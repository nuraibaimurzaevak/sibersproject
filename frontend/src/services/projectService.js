import api from './api';

const PROJECTS_URL = '/projects';

/**
 * Get all projects with optional filters
 */
export const getAllProjects = async (filters = {}) => {
    const response = await api.get(PROJECTS_URL, { params: filters });
    return response.data;
};

/**
 * Get project by id
 */
export const getProjectById = async (id) => {
    const response = await api.get(`${PROJECTS_URL}/${id}`);
    return response.data;
};

/**
 * Create new project
 */
export const createProject = async (projectData) => {
    const response = await api.post(PROJECTS_URL, projectData);
    return response.data;
};

/**
 * Update project
 */
export const updateProject = async (id, projectData) => {
    const response = await api.put(`${PROJECTS_URL}/${id}`, projectData);
    return response.data;
};

/**
 * Delete project
 */
export const deleteProject = async (id) => {
    await api.delete(`${PROJECTS_URL}/${id}`);
};

/**
 * Add employee to project
 */
export const addEmployeeToProject = async (projectId, employeeId) => {
    await api.post(`${PROJECTS_URL}/${projectId}/employees/${employeeId}`);
};

/**
 * Remove employee from project
 */
export const removeEmployeeFromProject = async (projectId, employeeId) => {
    await api.delete(`${PROJECTS_URL}/${projectId}/employees/${employeeId}`);
};