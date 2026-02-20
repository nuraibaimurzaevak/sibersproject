using System;
using System.Collections.Generic;

namespace Sibers.BusinessLogic.DTOs
{
    /// <summary>
    /// Data transfer object for Project
    /// </summary>
    public class ProjectDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string CustomerCompany { get; set; }
        public string ExecutorCompany { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public int Priority { get; set; }
        public int ManagerId { get; set; }
        public string ManagerName { get; set; }
        public List<EmployeeDto> Employees { get; set; }
        public List<TaskDto> Tasks { get; set; }
    }
}