import React, { useState, useRef } from 'react';
import { getAllEmployees, searchEmployees } from '../../services/employeeService';
import './EmployeeAutocomplete.css';

/**
 * Employee autocomplete component with search functionality
 * Supports both search and dropdown selection of employees
 * Supports filtering by specific roles
 */
export const EmployeeAutocomplete = ({ 
    value, 
    onChange, 
    placeholder = 'Search employee...',
    excludeIds = [],
    clearOnSelect = false,
    filterRoles = [] // <-- НОВЫЙ ПРОП: массив ролей для фильтрации, пустой = все роли
}) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    
    const wrapperRef = useRef(null);
    const searchTimeoutRef = useRef(null);

    /**
     * Filter employees by specified roles
     * @param {Array} employees - List of employees to filter
     * @returns {Array} Filtered employees
     */
    const filterByRoles = (employees) => {
        if (!filterRoles || filterRoles.length === 0) {
            return employees; // No filtering if empty array
        }
        return employees.filter(emp => filterRoles.includes(emp.role));
    };

    /**
     * Load all employees from the server
     * Filters out excluded employee IDs and applies role filtering
     */
    const loadAll = async () => {
        if (loading) return;
        
        setLoading(true);
        try {
            const employees = await getAllEmployees();
            let filtered = employees.filter(emp => !excludeIds.includes(emp.id));
            // Apply role filtering
            filtered = filterByRoles(filtered);
            setResults(filtered);
        } catch (error) {
            console.error('Error loading employees:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Search employees by query string
     * @param {string} searchQuery - Search term
     */
    const performSearch = async (searchQuery) => {
        if (!searchQuery.trim()) {
            await loadAll();
            return;
        }

        setLoading(true);
        try {
            const employees = await searchEmployees(searchQuery);
            let filtered = employees.filter(emp => !excludeIds.includes(emp.id));
            // Apply role filtering
            filtered = filterByRoles(filtered);
            setResults(filtered);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Handle input change with debounce
     * Waits 300ms before performing search
     */
    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        searchTimeoutRef.current = setTimeout(() => {
            performSearch(value);
        }, 300);
    };

    /**
     * Handle input focus - shows dropdown and loads initial data
     */
    const handleFocus = () => {
        setShowDropdown(true);
        // Load all only if no results yet
        if (results.length === 0 && !loading) {
            loadAll();
        }
    };

    /**
     * Handle employee selection
     * @param {Object} employee - Selected employee object
     */
    const handleSelect = (employee) => {
        setSelectedEmployee(employee);
        onChange(employee.id, employee);
        
        if (clearOnSelect) {
            setQuery('');
            setSelectedEmployee(null);
        } else {
            setQuery(employee.displayName || employee.fullName);
        }
        
        setShowDropdown(false);
    };

    /**
     * Clear current selection and reset state
     */
    const handleClear = () => {
        setQuery('');
        setSelectedEmployee(null);
        setResults([]);
        onChange(null, null);
    };

    // Close dropdown when clicking outside
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="employee-autocomplete" ref={wrapperRef}>
            <div className="autocomplete-input-wrapper">
                <input
                    type="text"
                    className="autocomplete-input"
                    value={query}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    placeholder={placeholder}
                />
                {(query || selectedEmployee) && (
                    <button 
                        type="button" 
                        className="clear-button"
                        onClick={handleClear}
                    >
                        ×
                    </button>
                )}
            </div>

            {showDropdown && (
                <div className="autocomplete-dropdown">
                    {loading && (
                        <div className="dropdown-loading">Loading...</div>
                    )}

                    {!loading && results.length === 0 && (
                        <div className="dropdown-empty">
                            No employees found
                            <button 
                                type="button" 
                                onClick={loadAll}
                                style={{marginLeft: '10px', fontSize: '12px'}}
                            >
                                Show all
                            </button>
                        </div>
                    )}

                    {!loading && results.map(employee => (
                        <div
                            key={employee.id}
                            className="dropdown-item"
                            onClick={() => handleSelect(employee)}
                        >
                            <div className="employee-info">
                                <span className="employee-name">{employee.fullName}</span>
                                <span className="employee-role">{employee.role}</span>
                            </div>
                            <span className="employee-email">{employee.email}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};