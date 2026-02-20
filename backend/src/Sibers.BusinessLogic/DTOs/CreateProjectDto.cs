using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Sibers.BusinessLogic.DTOs
{
    /// <summary>
    /// DTO for creating new project (Wizard steps)
    /// </summary>
    public class CreateProjectDto
    {
        // Step 1: Basic info
        [Required]
        [MaxLength(200)]
        public string Name { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Range(1, 10)]
        public int Priority { get; set; }

        // Step 2: Companies
        [Required]
        [MaxLength(200)]
        public string CustomerCompany { get; set; }

        [Required]
        [MaxLength(200)]
        public string ExecutorCompany { get; set; }

        // Step 3: Manager
        [Required]
        public int ManagerId { get; set; }

        // Step 4: Executors
        public List<int> EmployeeIds { get; set; } = new List<int>();

        // Step 5: Documents (handled separately)
    }
}