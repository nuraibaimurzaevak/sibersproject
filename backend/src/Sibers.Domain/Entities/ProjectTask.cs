using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;
using Sibers.Domain.Enums;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.Domain.Entities
{
    /// <summary>
    /// Task entity representing a project task with multiple assignees
    /// </summary>
    public class ProjectTask
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Name { get; set; }

        [MaxLength(1000)]
        public string Description { get; set; }

        public TaskStatus Status { get; set; } = TaskStatus.ToDo;

        [Range(1, 10)]
        public int Priority { get; set; }

        /// <summary>
        /// Foreign key to task author (creator)
        /// </summary>
        public int AuthorId { get; set; }

        /// <summary>
        /// Navigation property to task author
        /// </summary>
        [Required]
        public virtual Employee Author { get; set; }

        /// <summary>
        /// Many-to-many: Task assignees (executors)
        /// </summary>
        public virtual ICollection<Employee> Assignees { get; set; } = new List<Employee>();

        /// <summary>
        /// Foreign key to project
        /// </summary>
        public int ProjectId { get; set; }

        /// <summary>
        /// Navigation property to project
        /// </summary>
        [Required]
        public virtual Project Project { get; set; }
    }
}