using System.Collections.Generic;
using System.Threading.Tasks;
using Sibers.BusinessLogic.DTOs;

namespace Sibers.BusinessLogic.Interfaces
{
    /// <summary>
    /// Service interface for employee management
    /// </summary>
    public interface IEmployeeService
    {
        /// <summary>
        /// Get all employees
        /// </summary>
        Task<IEnumerable<EmployeeDto>> GetAllAsync();

        /// <summary>
        /// Get employee by id
        /// </summary>
        Task<EmployeeDto> GetByIdAsync(int id);

        /// <summary>
        /// Search employees by name with role info (for AJAX dropdown)
        /// </summary>
        Task<IEnumerable<EmployeeDto>> SearchAsync(string query);

        /// <summary>
        /// Create new employee with user account
        /// </summary>
        Task<EmployeeDto> CreateAsync(CreateEmployeeDto dto);

        /// <summary>
        /// Update employee
        /// </summary>
        Task UpdateAsync(int id, UpdateEmployeeDto dto);

        /// <summary>
        /// Delete employee
        /// </summary>
        Task DeleteAsync(int id, string directorUserId = null);
    }
}