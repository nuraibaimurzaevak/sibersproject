using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace Sibers.WebAPI.Controllers
{
     /// <summary>
    /// API controller for project management
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectsController : ControllerBase
    {
        private readonly IProjectService _projectService;
        private readonly IEmployeeService _employeeService;

        public ProjectsController(IProjectService projectService, IEmployeeService employeeService)
        {
            _projectService = projectService;
            _employeeService = employeeService;
        }

         /// <summary>
        /// Gets projects - all for Director, assigned for PM/Employee
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] string filter, [FromQuery] string sort)
        {
            try
            {
                var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
                
                if (roles.Contains("Director"))
                {
                    var allProjects = await _projectService.GetAllAsync(filter, sort);
                    return Ok(allProjects);
                }

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var employee = employees.FirstOrDefault();

                if (employee == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                var projects = await _projectService.GetByEmployeeIdAsync(employee.Id, filter, sort);
                return Ok(projects);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
        
        /// <summary>
        /// Gets project by ID with access control
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
                
                var project = await _projectService.GetByIdAsync(id);
                if (project == null) return NotFound();

                if (roles.Contains("Director"))
                    return Ok(project);

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var employee = employees.FirstOrDefault();

                if (employee == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                var hasAccess = project.ManagerId == employee.Id || 
                               project.Employees?.Any(e => e.Id == employee.Id) == true;
                
                if (!hasAccess)
                    return Forbid();

                return Ok(project);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Creates new project (Director only)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Create([FromBody] CreateProjectDto dto)
        {
            try
            {
                var project = await _projectService.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = project.Id }, project);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Updates project (Director only)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateProjectDto dto)
        {
            try
            {
                await _projectService.UpdateAsync(id, dto);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

         /// <summary>
        /// Deletes project (Director only)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                await _projectService.DeleteAsync(id);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Adds employee to project team
        /// </summary>
        [HttpPost("{projectId}/employees/{employeeId}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> AddEmployee(int projectId, int employeeId)
        {
            try
            {
                if (!await IsDirectorOrProjectManager(projectId))
                    return Forbid();

                await _projectService.AddEmployeeToProjectAsync(projectId, employeeId);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Removes employee from project team
        /// </summary>
        [HttpDelete("{projectId}/employees/{employeeId}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> RemoveEmployee(int projectId, int employeeId)
        {
            try
            {
                if (!await IsDirectorOrProjectManager(projectId))
                    return Forbid();

                await _projectService.RemoveEmployeeFromProjectAsync(projectId, employeeId);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

         /// <summary>
        /// Helper to check if user is Director or PM of the project
        /// </summary>
        private async Task<bool> IsDirectorOrProjectManager(int projectId)
        {
            var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
            if (roles.Contains("Director")) return true;

            if (!roles.Contains("ProjectManager")) return false;

            var email = User.FindFirst(ClaimTypes.Email)?.Value;
            var employees = await _employeeService.SearchAsync(email);
            var employee = employees.FirstOrDefault();

            if (employee == null) return false;

            var project = await _projectService.GetByIdAsync(projectId);
            return project?.ManagerId == employee.Id;
        }
    }
}