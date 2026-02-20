import React, { useState } from 'react';
import './TaskForm.css';
/**
 * Task creation and editing form component
 * Supports task name, description, priority, status and multiple assignees
 * Used in modal overlay for both creating new tasks and editing existing ones
 */
export const TaskForm = ({ employees, onSubmit, onCancel, initialData = null }) => {
    const [task, setTask] = useState({
        name: initialData?.name || '',
        description: initialData?.description || '',
        priority: initialData?.priority || 5,
        assigneeIds: initialData?.assigneeIds || [],
        status: initialData?.status ?? 0
    });

     /**
     * Handle form submission
     * Prevents default form behavior and calls onSubmit with task data
     */
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(task);
    };

    const toggleAssignee = (employeeId) => {
        setTask(prev => {
            const newAssigneeIds = prev.assigneeIds.includes(employeeId)
                ? prev.assigneeIds.filter(id => id !== employeeId)
                : [...prev.assigneeIds, employeeId];
            return { ...prev, assigneeIds: newAssigneeIds };
        });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content task-form">
                <h3>{initialData ? 'Edit Task' : 'Create New Task'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Task Name *</label>
                        <input
                            type="text"
                            value={task.name}
                            onChange={(e) => setTask({...task, name: e.target.value})}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={task.description}
                            onChange={(e) => setTask({...task, description: e.target.value})}
                            rows="3"
                        />
                    </div>
                    
                    <div className="form-row">
                        <div className="form-group">
                            <label>Priority (1-10)</label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={task.priority}
                                onChange={(e) => setTask({...task, priority: parseInt(e.target.value)})}
                            />
                        </div>
                         {/* Status field only visible in edit mode */}
                        {initialData && (
                            <div className="form-group">
                                <label>Status</label>
                                <select
                                    value={task.status}
                                    onChange={(e) => setTask({...task, status: parseInt(e.target.value)})}
                                >
                                    <option value="0">To Do</option>
                                    <option value="1">In Progress</option>
                                    <option value="2">Done</option>
                                </select>
                            </div>
                        )}
                    </div>
                    
                    <div className="form-group">
                        <label>Assignees (select multiple):</label>
                        <div className="assignees-multi-select">
                            {employees.map(emp => (
                                <label key={emp.id} className="assignee-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={task.assigneeIds.includes(emp.id)}
                                        onChange={() => toggleAssignee(emp.id)}
                                    />
                                    {emp.fullName}
                                </label>
                            ))}
                        </div>
                    </div>
                    
                    <div className="form-actions">
                        <button type="button" className="btn-cancel" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary">
                            {initialData ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};