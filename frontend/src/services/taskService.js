import api from './api';

const TASKS_URL = '/tasks';

/**
 * Get all tasks, optionally filtered by project
 */
export const getAllTasks = async (projectId) => {
    const params = projectId ? { projectId } : {};
    const response = await api.get(TASKS_URL, { params });
    return response.data;
};

/**
 * Get single task by ID
 */
export const getTaskById = async (id) => {
    const response = await api.get(`${TASKS_URL}/${id}`);
    return response.data;
};

/**
 * Create new task
 */
export const createTask = async (taskData) => {
    const response = await api.post(TASKS_URL, taskData);
    return response.data;
};

/**
 * Update existing task
 */
export const updateTask = async (id, taskData) => {
    const response = await api.put(`${TASKS_URL}/${id}`, taskData);
    return response.data;
};

/**
 * Change task status only
 */
export const changeTaskStatus = async (taskId, status) => {
    await api.patch(`${TASKS_URL}/${taskId}/status`, { status });
};

/**
 * Delete task by ID
 */
export const deleteTask = async (taskId) => {
    await api.delete(`${TASKS_URL}/${taskId}`);
};