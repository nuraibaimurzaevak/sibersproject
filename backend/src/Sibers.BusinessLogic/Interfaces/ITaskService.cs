using System.Collections.Generic;
using System.Threading.Tasks;
using Sibers.BusinessLogic.DTOs;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.BusinessLogic.Interfaces
{
    /// <summary>
    /// Service interface for task management
    /// </summary>
    public interface ITaskService
    {
        /// <summary>
        /// Gets all tasks with optional filtering by project and status
        /// </summary>
        Task<IEnumerable<TaskDto>> GetAllAsync(int? projectId = null, TaskStatus? status = null);

        /// <summary>
        /// Gets tasks assigned to employee or created by them
        /// </summary>
        Task<IEnumerable<TaskDto>> GetByEmployeeIdAsync(int employeeId, int? projectId = null, TaskStatus? status = null);

        /// <summary>
        /// Get task by id
        /// </summary>
        Task<TaskDto> GetByIdAsync(int id);

        /// <summary>
        /// Create new task
        /// </summary>
        Task<TaskDto> CreateAsync(CreateTaskDto dto, int authorId);

        /// <summary>
        /// Update task
        /// </summary>
        Task UpdateAsync(int id, CreateTaskDto dto);

        /// <summary>
        /// Delete task
        /// </summary>
        Task DeleteAsync(int id);

        /// <summary>
        /// Change task status
        /// </summary>
        Task ChangeStatusAsync(int id, TaskStatus newStatus);

        /// <summary>
        /// Assign task to employee
        /// </summary>
        Task AssignToEmployeeAsync(int taskId, int employeeId);
    }
}