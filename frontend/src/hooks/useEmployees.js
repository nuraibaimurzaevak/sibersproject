import { useState, useEffect, useCallback } from 'react';
import { searchEmployees, getAllEmployees } from '../services/employeeService';

/**
 * Custom hook for employee data management
 * Provides search functionality with debouncing
 * @param {string} initialQuery - Initial search query
 * @returns {Object} Employees data, loading state, and search function
 */
export const useEmployees = (initialQuery = '') => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Search employees with query string
     */
    const search = useCallback(async (query) => {
        if (!query || query.length < 2) {
            setEmployees([]);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await searchEmployees(query);
            setEmployees(data);
        } catch (err) {
            setError(err.message || 'Failed to search employees');
            setEmployees([]);
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Load all employees
     */
    const loadAll = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await getAllEmployees();
            setEmployees(data);
        } catch (err) {
            setError(err.message || 'Failed to load employees');
        } finally {
            setLoading(false);
        }
    }, []);

    // Load all on mount if no initial query
    useEffect(() => {
        if (!initialQuery) {
            loadAll();
        } else {
            search(initialQuery);
        }
    }, [initialQuery, loadAll, search]);

    return {
        employees,
        loading,
        error,
        search,
        loadAll,
    };
};