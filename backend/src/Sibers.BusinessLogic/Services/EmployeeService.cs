using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using Sibers.DataAccess.Repositories;
using Sibers.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Sibers.BusinessLogic.Services
{
     /// <summary>
    /// Service for managing employees and their Identity accounts
    /// </summary>
    public class EmployeeService : IEmployeeService
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<IdentityUser> _userManager;

        public EmployeeService(IUnitOfWork unitOfWork, UserManager<IdentityUser> userManager)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
        }

        /// <summary>
        /// Gets all employees with their roles
        /// </summary>
        public async Task<IEnumerable<EmployeeDto>> GetAllAsync()
        {
            var employees = await _unitOfWork.Employees.GetAllAsync();
            var result = new List<EmployeeDto>();

            foreach (var emp in employees)
            {
                var dto = await MapToDtoWithRoleAsync(emp);
                result.Add(dto);
            }

            return result;
        }
        
        /// <summary>
        /// Gets employee by ID
        /// </summary>

        public async Task<EmployeeDto> GetByIdAsync(int id)
        {
            var employee = await _unitOfWork.Employees.GetByIdAsync(id);
            if (employee == null) return null;

            return await MapToDtoWithRoleAsync(employee);
        }

        public async Task<IEnumerable<EmployeeDto>> SearchAsync(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return await GetAllAsync();
            }

            query = query.ToLower();
            var employees = await _unitOfWork.Employees.GetAsync(e => 
                e.FirstName.ToLower().Contains(query) ||
                e.LastName.ToLower().Contains(query) ||
                e.MiddleName.ToLower().Contains(query) ||
                e.Email.ToLower().Contains(query));

            var result = new List<EmployeeDto>();
            foreach (var emp in employees)
            {
                var dto = await MapToDtoWithRoleAsync(emp);
                result.Add(dto);
            }

            return result;
        }

        /// <summary>
        /// Creates new employee with Identity user account
        /// </summary>
        public async Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto)
        {
            var existingUser = await _userManager.FindByEmailAsync(dto.Email);
            if (existingUser != null)
            {
                throw new System.Exception("User with this email already exists");
            }

            var user = new IdentityUser
            {
                UserName = dto.Email,
                Email = dto.Email
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                throw new System.Exception($"Failed to create user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
            }

            await _userManager.AddToRoleAsync(user, dto.Role);

            var employee = new Employee
            {
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                MiddleName = dto.MiddleName,
                Email = dto.Email,
                UserId = user.Id
            };

            await _unitOfWork.Employees.AddAsync(employee);
            await _unitOfWork.SaveChangesAsync();

            return await MapToDtoWithRoleAsync(employee);
        }

        /// <summary>
        /// Updates employee data and optionally password
        /// </summary>

     public async Task UpdateAsync(int id, UpdateEmployeeDto dto)
{
    var employee = await _unitOfWork.Employees.GetByIdAsync(id);
    if (employee == null)
        throw new Exception("Employee not found");

    var user = await _userManager.FindByIdAsync(employee.UserId);
    if (user == null)
        throw new Exception("Associated user not found");

            // Update employee data
    employee.FirstName = dto.FirstName;
    employee.LastName = dto.LastName;
    employee.MiddleName = dto.MiddleName;
    employee.Email = dto.Email;

            // Update Identity user
    user.Email = dto.Email;
    user.UserName = dto.Email;
    user.NormalizedEmail = dto.Email.ToUpper();
    user.NormalizedUserName = dto.Email.ToUpper();

            // Update password only if provided
    if (!string.IsNullOrWhiteSpace(dto.Password))
    {
        var passwordHasher = new PasswordHasher<IdentityUser>();
        user.PasswordHash = passwordHasher.HashPassword(user, dto.Password);
        user.SecurityStamp = Guid.NewGuid().ToString(); // Важно для сброса сессий
    }

            // Save user once
    var result = await _userManager.UpdateAsync(user);
    if (!result.Succeeded)
    {
        throw new Exception($"Failed to update user: {string.Join(", ", result.Errors.Select(e => e.Description))}");
    }

            // Update role if changed
    var currentRoles = await _userManager.GetRolesAsync(user);
    var currentRole = currentRoles.FirstOrDefault();
    
    if (currentRole != dto.Role)
    {
        if (!string.IsNullOrEmpty(currentRole))
        {
            await _userManager.RemoveFromRoleAsync(user, currentRole);
        }
        await _userManager.AddToRoleAsync(user, dto.Role);
    }

    await _unitOfWork.Employees.UpdateAsync(employee);
    await _unitOfWork.SaveChangesAsync();

}
        /// <summary>
        /// Deletes employee if not managing projects and not deleting self
        /// </summary>
     public async Task DeleteAsync(int id, string directorUserId = null)
{
            // Prevent self-deletion
    var directorEmployee = await _unitOfWork.Employees.GetAsync(e => e.UserId == directorUserId);
    var directorId = directorEmployee.FirstOrDefault()?.Id;
    
    if (id == directorId)
    {
        throw new System.Exception("You cannot delete yourself");
    }

    var employee = await _unitOfWork.Employees.GetByIdAsync(id);
    if (employee == null) throw new System.Exception("Employee not found");

            // Check if managing projects
    var managedProjects = await _unitOfWork.Projects.GetAsync(p => p.ManagerId == id);
    if (managedProjects.Any())
    {
        var projectNames = string.Join(", ", managedProjects.Select(p => $"'{p.Name}'"));
        throw new System.Exception($"Cannot delete employee. They are manager of projects: {projectNames}. Please assign new managers first.");
    }

    var userId = employee.UserId;
    var context = _unitOfWork.Context;

            // Remove from project teams
    await context.Database.ExecuteSqlRawAsync(
        $"DELETE FROM ProjectEmployee WHERE EmployeeId = {id}");

            // Remove from task assignments
    await context.Database.ExecuteSqlRawAsync(
        $"DELETE FROM TaskAssignee WHERE EmployeeId = {id}");

            // Find director for task reassignment
    Employee director = null;
    if (!string.IsNullOrEmpty(directorUserId))
    {
        director = directorEmployee.FirstOrDefault();
    }

    if (director == null)
    {
        var directors = await _userManager.GetUsersInRoleAsync("Director");
        var directorUser = directors.FirstOrDefault();
        if (directorUser != null)
        {
            var directorEmployees = await _unitOfWork.Employees.GetAsync(e => e.UserId == directorUser.Id);
            director = directorEmployees.FirstOrDefault();
        }
    }

            // Reassign or delete authored tasks
    var authoredTasks = await _unitOfWork.Tasks.GetAsync(t => t.AuthorId == id);
    
    if (director != null && director.Id != id)
    {
        foreach (var task in authoredTasks)
        {
            task.AuthorId = director.Id;
            await _unitOfWork.Tasks.UpdateAsync(task);
        }
    }
    else
    {
        foreach (var task in authoredTasks)
        {
            await context.Database.ExecuteSqlRawAsync(
                $"DELETE FROM TaskAssignee WHERE TaskId = {task.Id}");
            
            await _unitOfWork.Tasks.DeleteAsync(task.Id);
        }
    }

    await _unitOfWork.SaveChangesAsync();

            // Delete employee
    await _unitOfWork.Employees.DeleteAsync(id);
    await _unitOfWork.SaveChangesAsync();

            // Delete Identity user
    if (!string.IsNullOrEmpty(userId))
    {
        var user = await _userManager.FindByIdAsync(userId);
        if (user != null)
        {
            await _userManager.DeleteAsync(user);
        }
    }
}

        /// <summary>
        /// Maps Employee to DTO with role from Identity
        /// </summary>
        private async Task<EmployeeDto> MapToDtoWithRoleAsync(Employee employee)
        {
            string role = "Unknown";
            
            if (!string.IsNullOrEmpty(employee.UserId))
            {
                var user = await _userManager.FindByIdAsync(employee.UserId);
                if (user != null)
                {
                    var roles = await _userManager.GetRolesAsync(user);
                    role = roles.FirstOrDefault() ?? "Unknown";
                }
            }

            return new EmployeeDto
            {
                Id = employee.Id,
                FirstName = employee.FirstName,
                LastName = employee.LastName,
                MiddleName = employee.MiddleName,
                Email = employee.Email,
                FullName = employee.FullName,
                Role = role,
                DisplayName = $"{employee.FullName} ({role})"
            };
        }
    }
}