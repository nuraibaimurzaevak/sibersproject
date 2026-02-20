using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Sibers.Domain.Entities
{
    /// <summary>
    /// Project entity representing a work project
    /// </summary>
    public class Project
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Name { get; set; }

        [Required]
        [MaxLength(200)]
        public string CustomerCompany { get; set; }

        [Required]
        [MaxLength(200)]
        public string ExecutorCompany { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        [Required]
        public DateTime EndDate { get; set; }

        [Range(1, 10)]
        public int Priority { get; set; }

        /// <summary>
        /// Foreign key to project manager (Employee)
        /// </summary>
        public int ManagerId { get; set; }

        /// <summary>
        /// Navigation property to project manager
        /// </summary>
        [Required]
        public virtual Employee Manager { get; set; }

        /// <summary>
        /// Many-to-many relationship with employees (executors)
        /// </summary>
        public virtual ICollection<Employee> Employees { get; set; } = new List<Employee>();

        /// <summary>
        /// One-to-many relationship with tasks
        /// </summary>
        public virtual ICollection<ProjectTask> Tasks { get; set; } = new List<ProjectTask>();

        /// <summary>
        /// Project documents
        /// </summary>
        public virtual ICollection<Document> Documents { get; set; } = new List<Document>();
    }
}