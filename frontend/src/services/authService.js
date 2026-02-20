import api from './api';

const AUTH_URL = '/auth';

/**
 * Authenticate user with email and password
 * Stores JWT token in localStorage on success
 */
export const login = async (email, password) => {
    const response = await api.post(`${AUTH_URL}/login`, {
        email,
        password
    });
    const { token, user } = response.data;
    localStorage.setItem('token', token);
    return user;
};

export const register = async (userData) => {
    const response = await api.post(`${AUTH_URL}/register`, userData);
    return response.data;
};
/**
 * Logout current user and remove JWT token from storage
 */
export const logout = () => {
    localStorage.removeItem('token');
};

export const getCurrentUser = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        
        // Extract claims using standard .NET Identity claim URIs
        const id = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
        const email = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
        const role = payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
        
        return {
            id: id,
            email: email,
            roles: role ? (Array.isArray(role) ? role : [role]) : []
        };
    } catch (e) {
        console.error('Error parsing token:', e);
        return null;
    }
};

/**
 * Check if user is currently authenticated
 */
export const isAuthenticated = () => {
    return !!localStorage.getItem('token');
};