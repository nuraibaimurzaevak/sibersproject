using Microsoft.EntityFrameworkCore;
using Sibers.BusinessLogic.DTOs;
using Sibers.BusinessLogic.Interfaces;
using Sibers.DataAccess;
using Sibers.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.BusinessLogic.Services
{

    /// <summary>
    /// Service for managing tasks within projects
    /// </summary>
    public class TaskService : ITaskService
    {
        private readonly SibersDbContext _context;

        public TaskService(SibersDbContext context)
        {
            _context = context;
        }

        /// <summary>
        /// Gets all tasks with optional filtering by project and status
        /// </summary>
        public async Task<IEnumerable<TaskDto>> GetAllAsync(int? projectId = null, TaskStatus? status = null)
        {
            var query = _context.Tasks
                .Include(t => t.Author)
                .Include(t => t.Assignees)
                .Include(t => t.Project)
                .AsQueryable();

            if (projectId.HasValue)
                query = query.Where(t => t.ProjectId == projectId.Value);

            if (status.HasValue)
                query = query.Where(t => t.Status == status.Value);

            var tasks = await query.ToListAsync();
            return tasks.Select(t => MapToDto(t));
        }

        /// <summary>
        /// Gets tasks where employee is author or assignee
        /// </summary>
        public async Task<IEnumerable<TaskDto>> GetByEmployeeIdAsync(int employeeId, int? projectId = null, TaskStatus? status = null)
        {
            var query = _context.Tasks
                .Include(t => t.Author)
                .Include(t => t.Assignees)
                .Include(t => t.Project)
                .Where(t => t.AuthorId == employeeId || t.Assignees.Any(a => a.Id == employeeId))
                .AsQueryable();

            if (projectId.HasValue)
                query = query.Where(t => t.ProjectId == projectId.Value);

            if (status.HasValue)
                query = query.Where(t => t.Status == status.Value);

            var tasks = await query.ToListAsync();
            return tasks.Select(t => MapToDto(t));
        }

         /// <summary>
        /// Gets task by ID with details
        /// </summary>
        public async Task<TaskDto> GetByIdAsync(int id)
        {
            var task = await _context.Tasks
                .Include(t => t.Author)
                .Include(t => t.Assignees)
                .Include(t => t.Project)
                .FirstOrDefaultAsync(t => t.Id == id);

            return MapToDto(task);
        }

         /// <summary>
        /// Creates new task with multiple assignees
        /// </summary>
        public async Task<TaskDto> CreateAsync(CreateTaskDto dto, int authorId)
        {
            var task = new ProjectTask
            {
                Name = dto.Name,
                Description = dto.Description,
                Status = dto.Status,
                Priority = dto.Priority,
                ProjectId = dto.ProjectId,
                AuthorId = authorId
            };

            // Add multiple assignees
            foreach (var assigneeId in dto.AssigneeIds)
            {
                var employee = await _context.Employees.FindAsync(assigneeId);
                if (employee != null)
                {
                    task.Assignees.Add(employee);
                }
            }

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync();

            return await GetByIdAsync(task.Id);
        }

        /// <summary>
        /// Updates task data and assignees
        /// </summary>
        public async Task UpdateAsync(int id, CreateTaskDto dto)
        {
            var task = await _context.Tasks
                .Include(t => t.Assignees)
                .FirstOrDefaultAsync(t => t.Id == id);
                
            if (task == null) throw new Exception("Task not found");

            task.Name = dto.Name;
            task.Description = dto.Description;
            task.Status = dto.Status;
            task.Priority = dto.Priority;

            // Replace assignees
            task.Assignees.Clear();
            foreach (var assigneeId in dto.AssigneeIds)
            {
                var employee = await _context.Employees.FindAsync(assigneeId);
                if (employee != null)
                {
                    task.Assignees.Add(employee);
                }
            }

            await _context.SaveChangesAsync();
        }

        /// <summary>
        /// Deletes task
        /// </summary>
        public async Task DeleteAsync(int id)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task != null)
            {
                _context.Tasks.Remove(task);
                await _context.SaveChangesAsync();
            }
        }


         /// <summary>
        /// Changes task status (ToDo, InProgress, Done)
        /// </summary
        public async Task ChangeStatusAsync(int id, TaskStatus newStatus)
        {
            var task = await _context.Tasks.FindAsync(id);
            if (task == null) throw new Exception("Task not found");

            task.Status = newStatus;
            await _context.SaveChangesAsync();
        }

         /// <summary>
        /// Assigns employee to task
        /// </summary>
        public async Task AssignToEmployeeAsync(int taskId, int employeeId)
        {
            var task = await _context.Tasks
                .Include(t => t.Assignees)
                .FirstOrDefaultAsync(t => t.Id == taskId);
                
            if (task == null) throw new Exception("Task not found");

            var employee = await _context.Employees.FindAsync(employeeId);
            if (employee == null) throw new Exception("Employee not found");

            // Add if not already assigned
            if (!task.Assignees.Any(e => e.Id == employeeId))
            {
                task.Assignees.Add(employee);
                await _context.SaveChangesAsync();
            }
        }

         /// <summary>
        /// Maps ProjectTask entity to DTO
        /// </summary>
        private TaskDto MapToDto(ProjectTask task)
        {
            if (task == null) return null;

            return new TaskDto
            {
                Id = task.Id,
                Name = task.Name,
                Description = task.Description,
                Status = task.Status,
                Priority = task.Priority,
                AuthorId = task.AuthorId,
                AuthorName = task.Author?.FullName,
                AssigneeIds = task.Assignees?.Select(a => a.Id).ToList() ?? new List<int>(),
                AssigneeNames = task.Assignees?.Select(a => a.FullName).ToList() ?? new List<string>(),
                ProjectId = task.ProjectId,
                ProjectName = task.Project?.Name
            };
        }
    }
}