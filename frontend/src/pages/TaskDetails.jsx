import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTaskById, changeTaskStatus, updateTask, deleteTask } from '../services/taskService';
import { getAllEmployees } from '../services/employeeService';
import { getCurrentUser } from '../services/authService';
import { TaskForm } from '../components/Tasks/TaskForm';
import './TaskDetails.css';

/**
 * Task detail page component
 * Displays full task information with status management and editing capabilities
 * Managers can edit/delete, assignees can change status
 */
export const TaskDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);

    const currentUser = getCurrentUser();
    const userRoles = currentUser?.roles || [];
    const isManager = userRoles.includes('Director') || userRoles.includes('ProjectManager');

    /**
     * Load task data and employees on mount and when task id changes
     */
    useEffect(() => {
        loadData();
    }, [id]);

    /**
     * Load task details and employee list in parallel
     */
    const loadData = async () => {
        setLoading(true);
        await Promise.all([loadTask(), loadEmployees()]);
        setLoading(false);
    };

    /**
     * Fetch task details by ID
     */
    const loadTask = async () => {
        try {
            const data = await getTaskById(parseInt(id));
            setTask(data);
        } catch (error) {
            console.error('Error loading task:', error);
        }
    };

     /**
     * Load all employees for task editing form
     */
    const loadEmployees = async () => {
        try {
            const data = await getAllEmployees();
            setEmployees(data);
        } catch (error) {
            console.error('Error loading employees:', error);
        }
    };

    /**
     * Update task with new data from edit form
ъ     */
    const handleUpdate = async (taskData) => {
        try {
            await updateTask(parseInt(id), taskData);
            setIsEditing(false);
            await loadTask();
        } catch (error) {
            alert('Error updating task: ' + error.message);
        }
    };

    /**
     * Change task status and reload task data
     */
    const handleStatusChange = async (newStatus) => {
        try {
            await changeTaskStatus(parseInt(id), parseInt(newStatus));
            await loadTask();
        } catch (error) {
            alert('Error changing status: ' + error.message);
        }
    };

     /**
     * Delete task after confirmation and navigate back to project
     */
    const handleDelete = async () => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await deleteTask(parseInt(id));
            navigate(`/projects/${task.projectId}`);
        } catch (error) {
            alert('Error deleting task: ' + error.message);
        }
    };

    /**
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

    /**
     * Get human readable status label
     */
    const getStatusLabel = (status) => {
        switch (status) {
            case 0: return 'To Do';
            case 1: return 'In Progress';
            case 2: return 'Done';
            default: return 'Unknown';
        }
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!task) return <div className="error">Task not found</div>;

    return (
        <div className="task-detail-page">
            <button className="btn-back" onClick={() => navigate(`/projects/${task.projectId}`)}>
                ← Back to Project
            </button>

            {isEditing ? (
                <TaskForm
                    employees={employees}
                    onSubmit={handleUpdate}
                    onCancel={() => setIsEditing(false)}
                    initialData={task}
                />
            ) : (
                <div className="task-detail-content">
                    <div className="task-header">
                        <h1>{task.name}</h1>
                        <span 
                            className="task-status"
                            style={{ backgroundColor: getStatusColor(task.status) }}
                        >
                            {getStatusLabel(task.status)}
                        </span>
                    </div>

                    <p className="task-description">{task.description}</p>

                    <div className="task-info-grid">
                        <div className="info-item">
                            <label>Priority:</label>
                            <span>{task.priority}/10</span>
                        </div>
                        <div className="info-item">
                            <label>Author:</label>
                            <span>{task.authorName}</span>
                        </div>
                        <div className="info-item">
                            <label>Project:</label>
                            <span>{task.projectName}</span>
                        </div>
                    </div>

                    <div className="task-assignees-section">
                        <h3>Assignees</h3>
                        {task.assigneeNames?.length > 0 ? (
                            <ul className="assignees-list">
                                {task.assigneeNames.map((name, idx) => (
                                    <li key={idx}>{name}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="unassigned">No assignees</p>
                        )}
                    </div>

                    <div className="task-actions">
                        {/* Status change available to managers and assigned employees */}
                        {(isManager || task.assigneeIds?.includes(currentUser?.id)) && (
                            <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                className="status-select"
                            >
                                <option value="0">To Do</option>
                                <option value="1">In Progress</option>
                                <option value="2">Done</option>
                            </select>
                        )}
                        
                        {/* Edit and delete only for managers */}
                        {isManager && (
                            <>
                                <button className="btn-primary" onClick={() => setIsEditing(true)}>
                                    Edit
                                </button>
                                <button className="btn-danger" onClick={handleDelete}>
                                    Delete
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};