using System.Collections.Generic;
using TaskStatus = Sibers.Domain.Enums.TaskStatus;

namespace Sibers.BusinessLogic.DTOs
{
    /// <summary>
    /// DTO for task data with multiple assignees
    /// </summary>
    public class TaskDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public TaskStatus Status { get; set; }
        public int Priority { get; set; }
        public int AuthorId { get; set; }
        public string AuthorName { get; set; }
        
        /// <summary>
        /// IDs of all assignees
        /// </summary>
        public List<int> AssigneeIds { get; set; } = new List<int>();
        
        /// <summary>
        /// Names of all assignees for display
        /// </summary>
        public List<string> AssigneeNames { get; set; } = new List<string>();
        
        public int ProjectId { get; set; }
        public string ProjectName { get; set; }
    }
}