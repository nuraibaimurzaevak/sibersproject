using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.WebAPI.Controllers
{
    /// <summary>
    /// API controller for task management
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;
        private readonly IProjectService _projectService;
        private readonly IEmployeeService _employeeService;

        public TasksController(ITaskService taskService, IProjectService projectService, IEmployeeService employeeService)
        {
            _taskService = taskService;
            _projectService = projectService;
            _employeeService = employeeService;
        }

        /// <summary>
        /// Gets tasks - all for Director, assigned for PM/Employee
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] int? projectId, [FromQuery] TaskStatus? status)
        {
            try
            {
                var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
                
                if (roles.Contains("Director"))
                {
                    var allTasks = await _taskService.GetAllAsync(projectId, status);
                    return Ok(allTasks);
                }

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var employee = employees.FirstOrDefault();

                if (employee == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                var employeeTasks = await _taskService.GetByEmployeeIdAsync(employee.Id, projectId, status);
                return Ok(employeeTasks);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Gets task by ID with access control
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            try
            {
                var task = await _taskService.GetByIdAsync(id);
                if (task == null) return NotFound();

                var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
                
                if (roles.Contains("Director"))
                    return Ok(task);

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var employee = employees.FirstOrDefault();

                if (employee == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                if (roles.Contains("ProjectManager"))
                {
                    var project = await _projectService.GetByIdAsync(task.ProjectId);
                    if (project?.ManagerId == employee.Id)
                        return Ok(task);
                }

                if (task.AuthorId == employee.Id || task.AssigneeIds.Contains(employee.Id))
                    return Ok(task);

                return Forbid();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Creates new task in project
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Create([FromBody] CreateTaskDto dto)
        {
            try
            {
                if (!await IsDirectorOrProjectManager(dto.ProjectId))
                    return Forbid();

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var author = employees.FirstOrDefault();

                if (author == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                var task = await _taskService.CreateAsync(dto, author.Id);
                return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Updates task data
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateTaskDto dto)
        {
            try
            {
                var existingTask = await _taskService.GetByIdAsync(id);
                if (existingTask == null) return NotFound();

                if (!await IsDirectorOrProjectManager(existingTask.ProjectId))
                    return Forbid();

                await _taskService.UpdateAsync(id, dto);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Changes task status (ToDo, InProgress, Done)
        /// </summary>
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> ChangeStatus(int id, [FromBody] ChangeStatusDto dto)
        {
            try
            {
                var task = await _taskService.GetByIdAsync(id);
                if (task == null) return NotFound();

                var roles = User.FindAll(ClaimTypes.Role).Select(r => r.Value).ToList();
                
                if (roles.Contains("Director"))
                {
                    await _taskService.ChangeStatusAsync(id, dto.Status);
                    return NoContent();
                }

                var email = User.FindFirst(ClaimTypes.Email)?.Value;
                var employees = await _employeeService.SearchAsync(email);
                var employee = employees.FirstOrDefault();

                if (employee == null)
                    return Unauthorized(new { Message = "Employee profile not found" });

                if (roles.Contains("ProjectManager"))
                {
                    var project = await _projectService.GetByIdAsync(task.ProjectId);
                    if (project?.ManagerId == employee.Id)
                    {
                        await _taskService.ChangeStatusAsync(id, dto.Status);
                        return NoContent();
                    }
                }

                if (task.AuthorId == employee.Id || task.AssigneeIds.Contains(employee.Id))
                {
                    await _taskService.ChangeStatusAsync(id, dto.Status);
                    return NoContent();
                }

                return Forbid();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Assigns employee to task
        /// </summary>
        [HttpPost("{id}/assign/{employeeId}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Assign(int id, int employeeId)
        {
            try
            {
                var task = await _taskService.GetByIdAsync(id);
                if (task == null) return NotFound();

                if (!await IsDirectorOrProjectManager(task.ProjectId))
                    return Forbid();

                await _taskService.AssignToEmployeeAsync(id, employeeId);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Deletes task
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var task = await _taskService.GetByIdAsync(id);
                if (task == null) return NotFound();

                if (!await IsDirectorOrProjectManager(task.ProjectId))
                    return Forbid();

                await _taskService.DeleteAsync(id);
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

    /// <summary>
    /// DTO for status change request
    /// </summary>
    public class ChangeStatusDto
    {
        public TaskStatus Status { get; set; }
    }
}