namespace Sibers.Domain.Constants
{
    /// <summary>
    /// Application user roles constants
    /// </summary>
    public static class UserRoles
    {
        /// <summary>
        /// Director role - full access to all entities
        /// </summary>
        public const string Director = "Director";

        /// <summary>
        /// Project manager role - can manage own projects and tasks
        /// </summary>
        public const string ProjectManager = "ProjectManager";

        /// <summary>
        /// Employee role - can view own projects and update task status
        /// </summary>
        public const string Employee = "Employee";
    }
}