using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace Sibers.Domain.Entities
{
    /// <summary>
    /// Employee entity representing a user in the system
    /// </summary>
    public class Employee
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; }

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; }

        [MaxLength(100)]
        public string MiddleName { get; set; }

        [Required]
        [EmailAddress]
        [MaxLength(255)]
        public string Email { get; set; }

        /// <summary>
        /// Foreign key to ASP.NET Identity User
        /// </summary>
        public string UserId { get; set; }

        /// <summary>
        /// Projects where employee is the manager
        /// </summary>
        public virtual ICollection<Project> ManagedProjects { get; set; } = new List<Project>();

        /// <summary>
        /// Projects where employee participates as executor
        /// </summary>
        public virtual ICollection<Project> Projects { get; set; } = new List<Project>();

        /// <summary>
        /// Tasks where this employee is assigned (many-to-many)
        /// </summary>
        public virtual ICollection<ProjectTask> AssignedTasks { get; set; } = new List<ProjectTask>();

        /// <summary>
        /// Tasks created by this employee
        /// </summary>
        public virtual ICollection<ProjectTask> AuthoredTasks { get; set; } = new List<ProjectTask>();

        /// <summary>
        /// Full name of employee (LastName FirstName MiddleName)
        /// </summary>
        public string FullName => $"{LastName} {FirstName} {MiddleName}".Trim();
    }
}