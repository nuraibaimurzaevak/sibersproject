namespace Sibers.Domain.Enums;

/// <summary>
/// Task status enumeration
/// </summary>
public enum TaskStatus
{
    /// <summary>
    /// Task is waiting to be started
    /// </summary>
    ToDo,
    
    /// <summary>
    /// Task is currently in progress
    /// </summary>
    InProgress,
    
    /// <summary>
    /// Task is completed
    /// </summary>
    Done
}