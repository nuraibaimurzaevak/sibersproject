namespace Sibers.Domain.Enums;

/// <summary>
/// Project status enumeration
/// </summary>
public enum ProjectStatus
{
    /// <summary>
    /// Project has not started yet
    /// </summary>
    NotStarted,
    
    /// <summary>
    /// Project is currently active
    /// </summary>
    InProgress,
    
    /// <summary>
    /// Project is finished successfully
    /// </summary>
    Completed,
    
    /// <summary>
    /// Project was cancelled
    /// </summary>
    Cancelled
}