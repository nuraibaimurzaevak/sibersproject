using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.BusinessLogic.DTOs
{
    /// <summary>
    /// DTO for creating/updating task with multiple assignees
    /// </summary>
    public class CreateTaskDto
    {
        [Required]
        [MaxLength(200)]
        public string Name { get; set; }

        [MaxLength(1000)]
        public string Description { get; set; }

        public TaskStatus Status { get; set; } = TaskStatus.ToDo;

        [Range(1, 10)]
        public int Priority { get; set; }

        [Required]
        public int ProjectId { get; set; }

        /// <summary>
        /// Multiple assignee IDs
        /// </summary>
        public List<int> AssigneeIds { get; set; } = new List<int>();
    }
}