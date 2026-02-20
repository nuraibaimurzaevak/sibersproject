import api from './api';

const EMPLOYEES_URL = '/employees';

/**
 * Get all employees
 */
export const getAllEmployees = async () => {
    const response = await api.get(EMPLOYEES_URL);
    return response.data;
};

/**
 * Search employees by query
 */
export const searchEmployees = async (query) => {
    const response = await api.get(`${EMPLOYEES_URL}/search`, {
        params: { query }
    });
    return response.data;
};

/**
 * Get employee by id
 */
export const getEmployeeById = async (id) => {
    const response = await api.get(`${EMPLOYEES_URL}/${id}`);
    return response.data;
};

/**
 * Create new employee
 */
export const createEmployee = async (employeeData) => {
    const response = await api.post(EMPLOYEES_URL, employeeData);
    return response.data;
};

/**
 * Update employee
 */
export const updateEmployee = async (id, employeeData) => {
    console.log('=== updateEmployee START ===');
    console.log('URL:', `${EMPLOYEES_URL}/${id}`);
    console.log('Data:', JSON.stringify(employeeData, null, 2));
    
    try {
        const response = await api.put(`${EMPLOYEES_URL}/${id}`, employeeData);
        console.log('Response status:', response.status);
        console.log('Response data:', response.data);
        console.log('=== updateEmployee END ===');
        return response.data;
    } catch (error) {
        console.error('=== updateEmployee ERROR ===');
        console.error('Error:', error);
        console.error('Response:', error.response);
        console.error('Response data:', error.response?.data);
        throw error;
    }
};

/**
 * Delete employee
 */
export const deleteEmployee = async (id) => {
    await api.delete(`${EMPLOYEES_URL}/${id}`);
};