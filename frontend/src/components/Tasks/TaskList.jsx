import React from 'react';
import { useNavigate } from 'react-router-dom';
import './TaskList.css';


/*
 * Task list component displaying project tasks with status and assignment info
 * Supports status updates for managers and assigned employees
 */
export const TaskList = ({ tasks, onStatusChange, isManager, currentUser }) => {
    const navigate = useNavigate();


     /*
     * Get color code for task status
     */

    const getStatusColor = (status) => {
        switch (status) {
            case 0: return '#9e9e9e';
            case 1: return '#ff9800';
            case 2: return '#4caf50';
            default: return '#9e9e9e';
        }
    };

    const getStatusLabel = (status) => {
        switch (status) {
            case 0: return 'To Do';
            case 1: return 'In Progress';
            case 2: return 'Done';
            default: return 'Unknown';
        }
    };

    /*
     * Check if current user can edit task status
     * Managers can edit any task, regular users only their assigned tasks
     */

    const canEditTask = (task) => {
        if (isManager) return true;
        if (!currentUser) return false;
        return task.assigneeIds?.includes(currentUser.id);
    };

    return (
        <div className="tasks-list">
            {tasks.length === 0 ? (
                <div className="empty-tasks">No tasks yet</div>
            ) : (
                tasks.map(task => (
                    <div 
                        key={task.id} 
                        className="task-card" 
                        onClick={() => navigate(`/tasks/${task.id}`)}
                    >
                        <div className="task-header">
                            <h4>{task.name}</h4>
                            <span 
                                className="task-status"
                                style={{ backgroundColor: getStatusColor(task.status) }}
                            >
                                {getStatusLabel(task.status)}
                            </span>
                        </div>
                        <p className="task-description">{task.description}</p>
                        <div className="task-meta">
                            <span>Priority: {task.priority}</span>
                            <span>Author: {task.authorName}</span>
                        </div>
                        <div className="task-assignees">
                            {task.assigneeNames?.length > 0 ? (
                                <span>Assigned to: {task.assigneeNames.join(', ')}</span>
                            ) : (
                                <span className="unassigned">Unassigned</span>
                            )}
                        </div>
                        {/* Show status selector if user has edit permissions */}
                        {canEditTask(task) && onStatusChange && (
                            <div className="task-actions" onClick={(e) => e.stopPropagation()}>
                                <select
                                    value={task.status}
                                    onChange={(e) => onStatusChange(task.id, e.target.value)}
                                    className="status-select"
                                >
                                    <option value="0">To Do</option>
                                    <option value="1">In Progress</option>
                                    <option value="2">Done</option>
                                </select>
                            </div>
                        )}
                    </div>
                ))
            )}
        </div>
    );
};