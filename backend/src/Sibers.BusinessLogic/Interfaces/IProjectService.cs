using System.Collections.Generic;
using System.Threading.Tasks;
using Sibers.BusinessLogic.DTOs;

namespace Sibers.BusinessLogic.Interfaces
{
    /// <summary>
    /// Service interface for project management
    /// </summary>
    public interface IProjectService
    {
        /// <summary>
        /// Get all projects with filtering and sorting
        /// </summary>
         Task<IEnumerable<ProjectDto>> GetAllAsync(string filterBy = null, string sortBy = null);
          /// <summary>
        /// Gets projects where employee is manager or team member
        /// </summary>
         Task<IEnumerable<ProjectDto>> GetByEmployeeIdAsync(int employeeId, string filterBy = null, string sortBy = null);
        /// <summary>
        /// Gets project by ID with team and tasks
        /// </summary>
        Task<ProjectDto> GetByIdAsync(int id);

        /// <summary>
        /// Create new project
        /// </summary>
        Task<ProjectDto> CreateAsync(CreateProjectDto dto);

        /// <summary>
        /// Update project
        /// </summary>
        Task UpdateAsync(int id, CreateProjectDto dto);

        /// <summary>
        /// Delete project
        /// </summary>
        Task DeleteAsync(int id);

        /// <summary>
        /// Adds employee to project team
        /// </summary>
        Task AddEmployeeToProjectAsync(int projectId, int employeeId);

        /// <summary>
        /// Removes employee from project team
        /// </summary>
        Task RemoveEmployeeFromProjectAsync(int projectId, int employeeId);
    }
}