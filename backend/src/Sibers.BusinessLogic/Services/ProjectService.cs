using Microsoft.EntityFrameworkCore;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using Sibers.DataAccess;
using Sibers.DataAccess.Repositories;
using Sibers.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Sibers.BusinessLogic.Services
{
    /// <summary>
    /// Service for managing projects, teams and project tasks
    /// </summary>
    public class ProjectService : IProjectService
    {
        private readonly IUnitOfWork _unitOfWork;

        public ProjectService(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        /// <summary>
        /// Gets all projects with optional filtering and sorting
        /// </summary>

        public async Task<IEnumerable<ProjectDto>> GetAllAsync(string filterBy = null, string sortBy = null)
        {
            var projects = await _unitOfWork.Projects.GetAllAsync();
            var query = projects.AsQueryable();

            // Filter by date range, priority or customer
            if (!string.IsNullOrEmpty(filterBy))
            {
                var filters = filterBy.Split(';');
                foreach (var filter in filters)
                {
                    var parts = filter.Split(':');
                    if (parts.Length == 2)
                    {
                        var key = parts[0].ToLower();
                        var value = parts[1];

                        switch (key)
                        {
                            case "startdatefrom":
                                if (DateTime.TryParse(value, out var fromDate))
                                    query = query.Where(p => p.StartDate >= fromDate);
                                break;
                            case "startdateto":
                                if (DateTime.TryParse(value, out var toDate))
                                    query = query.Where(p => p.StartDate <= toDate);
                                break;
                            case "priority":
                                if (int.TryParse(value, out var priority))
                                    query = query.Where(p => p.Priority == priority);
                                break;
                            case "customer":
                                query = query.Where(p => p.CustomerCompany.Contains(value));
                                break;
                        }
                    }
                }
            }

            // Sort by name, priority or start date
            if (!string.IsNullOrEmpty(sortBy))
            {
                switch (sortBy.ToLower())
                {
                    case "name":
                        query = query.OrderBy(p => p.Name);
                        break;
                    case "priority":
                        query = query.OrderByDescending(p => p.Priority);
                        break;
                    case "startdate":
                        query = query.OrderBy(p => p.StartDate);
                        break;
                    default:
                        query = query.OrderBy(p => p.Name);
                        break;
                }
            }

            return query.Select(p => MapToDto(p)).ToList();
        }

         /// <summary>
        /// Gets projects where employee is manager or team member
        /// </summary>

        public async Task<IEnumerable<ProjectDto>> GetByEmployeeIdAsync(int employeeId, string filterBy = null, string sortBy = null)
        {
            var context = _unitOfWork.Context;
            var query = context.Set<Project>()
                .Include(p => p.Manager)
                .Include(p => p.Employees)
                .Include(p => p.Tasks)
                .Where(p => p.ManagerId == employeeId || p.Employees.Any(e => e.Id == employeeId))
                .AsQueryable();

            // Apply same filtering as GetAllAsync
            if (!string.IsNullOrEmpty(filterBy))
            {
                var filters = filterBy.Split(';');
                foreach (var filter in filters)
                {
                    var parts = filter.Split(':');
                    if (parts.Length == 2)
                    {
                        var key = parts[0].ToLower();
                        var value = parts[1];

                        switch (key)
                        {
                            case "startdatefrom":
                                if (DateTime.TryParse(value, out var fromDate))
                                    query = query.Where(p => p.StartDate >= fromDate);
                                break;
                            case "startdateto":
                                if (DateTime.TryParse(value, out var toDate))
                                    query = query.Where(p => p.StartDate <= toDate);
                                break;
                            case "priority":
                                if (int.TryParse(value, out var priority))
                                    query = query.Where(p => p.Priority == priority);
                                break;
                            case "customer":
                                query = query.Where(p => p.CustomerCompany.Contains(value));
                                break;
                        }
                    }
                }
            }

            // Apply same sorting
            if (!string.IsNullOrEmpty(sortBy))
            {
                switch (sortBy.ToLower())
                {
                    case "name":
                        query = query.OrderBy(p => p.Name);
                        break;
                    case "priority":
                        query = query.OrderByDescending(p => p.Priority);
                        break;
                    case "startdate":
                        query = query.OrderBy(p => p.StartDate);
                        break;
                    default:
                        query = query.OrderBy(p => p.Name);
                        break;
                }
            }

            var projects = await query.ToListAsync();
            return projects.Select(p => MapToDto(p)).ToList();
        }

        /// <summary>
        /// Gets project by ID with manager, team and tasks
        /// </summary>

        public async Task<ProjectDto> GetByIdAsync(int id)
        {
            var context = _unitOfWork.Context;
            var project = await context.Set<Project>()
                .Include(p => p.Manager)
                .Include(p => p.Employees)
                .Include(p => p.Tasks)
                    .ThenInclude(t => t.Assignees)
                .FirstOrDefaultAsync(p => p.Id == id);

            return MapToDto(project);
        }

        /// <summary>
        /// Creates new project with team members
        /// </summary>

        public async Task<ProjectDto> CreateAsync(CreateProjectDto dto)
        {
            var context = _unitOfWork.Context;
            var project = new Project
            {
                Name = dto.Name,
                CustomerCompany = dto.CustomerCompany,
                ExecutorCompany = dto.ExecutorCompany,
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                Priority = dto.Priority,
                ManagerId = dto.ManagerId
            };

             // Add team members if specified
            if (dto.EmployeeIds != null && dto.EmployeeIds.Any())
            {
                var employees = await context.Set<Employee>()
                    .Where(e => dto.EmployeeIds.Contains(e.Id))
                    .ToListAsync();

                foreach (var emp in employees)
                {
                    project.Employees.Add(emp);
                }
            }

            await _unitOfWork.Projects.AddAsync(project);
            await _unitOfWork.SaveChangesAsync();

            return await GetByIdAsync(project.Id);
        }

          /// <summary>
        /// Updates project data and team composition
        /// </summary>
        public async Task UpdateAsync(int id, CreateProjectDto dto)
        {
            var context = _unitOfWork.Context;
            var project = await context.Set<Project>()
                .Include(p => p.Employees)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (project == null) throw new Exception("Project not found");

            // Update basic info

            project.Name = dto.Name;
            project.CustomerCompany = dto.CustomerCompany;
            project.ExecutorCompany = dto.ExecutorCompany;
            project.StartDate = dto.StartDate;
            project.EndDate = dto.EndDate;
            project.Priority = dto.Priority;
            project.ManagerId = dto.ManagerId;

            // Replace team members
            project.Employees.Clear();
            if (dto.EmployeeIds != null && dto.EmployeeIds.Any())
            {
                var employees = await context.Set<Employee>()
                    .Where(e => dto.EmployeeIds.Contains(e.Id))
                    .ToListAsync();

                foreach (var emp in employees)
                {
                    project.Employees.Add(emp);
                }
            }

            await _unitOfWork.SaveChangesAsync();
        }

        /// <summary>
        /// Deletes project
        /// </summary>
        public async Task DeleteAsync(int id)
        {
            await _unitOfWork.Projects.DeleteAsync(id);
            await _unitOfWork.SaveChangesAsync();
        }

         /// <summary>
        /// Adds employee to project team
        /// </summary>
        public async Task AddEmployeeToProjectAsync(int projectId, int employeeId)
        {
            var context = _unitOfWork.Context;
            var project = await context.Set<Project>()
                .Include(p => p.Employees)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null) throw new Exception("Project not found");

            var employee = await context.Set<Employee>().FindAsync(employeeId);
            if (employee == null) throw new Exception("Employee not found");

            if (!project.Employees.Any(e => e.Id == employeeId))
            {
                project.Employees.Add(employee);
                await _unitOfWork.SaveChangesAsync();
            }
        }

        /// <summary>
        /// Removes employee from project team
        /// </summary>
        public async Task RemoveEmployeeFromProjectAsync(int projectId, int employeeId)
        {
            var context = _unitOfWork.Context;
            var project = await context.Set<Project>()
                .Include(p => p.Employees)
                .FirstOrDefaultAsync(p => p.Id == projectId);

            if (project == null) throw new Exception("Project not found");

            var employee = project.Employees.FirstOrDefault(e => e.Id == employeeId);
            if (employee != null)
            {
                project.Employees.Remove(employee);
                await _unitOfWork.SaveChangesAsync();
            }
        }

        /// <summary>
        /// Maps Project entity to DTO
        /// </summary>
        private ProjectDto MapToDto(Project project)
        {
            if (project == null) return null;

            return new ProjectDto
            {
                Id = project.Id,
                Name = project.Name,
                CustomerCompany = project.CustomerCompany,
                ExecutorCompany = project.ExecutorCompany,
                StartDate = project.StartDate,
                EndDate = project.EndDate,
                Priority = project.Priority,
                ManagerId = project.ManagerId,
                ManagerName = project.Manager?.FullName,
                Employees = project.Employees?.Select(e => new EmployeeDto
                {
                    Id = e.Id,
                    FirstName = e.FirstName,
                    LastName = e.LastName,
                    MiddleName = e.MiddleName,
                    FullName = e.FullName,
                    Email = e.Email
                }).ToList(),
                Tasks = project.Tasks?.Select(t => new TaskDto
                {
                    Id = t.Id,
                    Name = t.Name,
                    Status = t.Status,
                    Priority = t.Priority,
                    AssigneeNames = t.Assignees?.Select(a => a.FullName).ToList() ?? new List<string>()
                }).ToList()
            };
        }
    }
}