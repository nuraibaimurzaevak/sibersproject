using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Sibers.WebAPI.Controllers
{
    /// <summary>
    /// API controller for employee management
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class EmployeesController : ControllerBase
    {
        private readonly IEmployeeService _employeeService;

        public EmployeesController(IEmployeeService employeeService)
        {
            _employeeService = employeeService;
        }

        /// <summary>
        /// Gets all employees with roles
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> GetAll()
        {
            var employees = await _employeeService.GetAllAsync();
            return Ok(employees);
        }

        /// <summary>
        /// Gets employee by ID
        /// </summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> GetById(int id)
        {
            var employee = await _employeeService.GetByIdAsync(id);
            if (employee == null) return NotFound();
            return Ok(employee);
        }

        /// <summary>
        /// Search employees by name or email
        /// </summary>
        [HttpGet("search")]
        [Authorize(Roles = "Director,ProjectManager")]
        public async Task<IActionResult> Search([FromQuery] string q)
        {
            var employees = await _employeeService.SearchAsync(q);
            return Ok(employees);
        }

        /// <summary>
        /// Creates new employee with Identity account
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Create([FromBody] CreateEmployeeDto dto)
        {
            try
            {
                var employee = await _employeeService.CreateAsync(dto);
                return CreatedAtAction(nameof(GetById), new { id = employee.Id }, employee);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Updates employee data and optionally password
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeDto dto)
        {
            try
            {
                Console.WriteLine($"=== Update Employee {id} ===");
                Console.WriteLine($"FirstName: {dto.FirstName}");
                Console.WriteLine($"LastName: {dto.LastName}");
                Console.WriteLine($"Email: {dto.Email}");
                Console.WriteLine($"Role: {dto.Role}");
                Console.WriteLine($"Password is null: {dto.Password == null}");
                Console.WriteLine($"Password is empty: {string.IsNullOrEmpty(dto.Password)}");
                Console.WriteLine($"Password is whitespace: {string.IsNullOrWhiteSpace(dto.Password)}");
                Console.WriteLine($"Password length: {dto.Password?.Length ?? 0}");
                if (!string.IsNullOrEmpty(dto.Password))
                {
                    Console.WriteLine($"Password value: {dto.Password}");
                }
                Console.WriteLine("===========================");
                
                await _employeeService.UpdateAsync(id, dto);
                return NoContent();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in Update: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return BadRequest(new { Message = ex.Message });
            }
        }

        /// <summary>
        /// Deletes employee (prevents self-deletion)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Director")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                var directorUserId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                await _employeeService.DeleteAsync(id, directorUserId);
                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }
    }
}