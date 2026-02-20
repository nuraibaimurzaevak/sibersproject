import React, { useState } from 'react';
import { EmployeeAutocomplete } from './EmployeeAutocomplete';
import './EmployeeSelect.css';

/**
 * Multi-select component for employees
 * Allows selecting multiple employees with tags display
 * Used for selecting project executors
 * 
 * @param {Object} props - Component props
 * @param {Array<number>} props.value - Array of selected employee IDs
 * @param {Function} props.onChange - Callback when selection changes (ids, employees) => void
 * @param {string} props.placeholder - Placeholder text
 * @param {number} props.max - Maximum number of selections allowed
 * @param {Array<string>} props.filterRoles - Filter employees by specific roles
 */
export const EmployeeSelect = ({ 
    value = [], 
    onChange, 
    placeholder = 'Add employee...',
    max = null,
    filterRoles = []
}) => {
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [showAutocomplete, setShowAutocomplete] = useState(false);

    const handleAdd = (id, employee) => {
        if (!id || selectedEmployees.find(e => e.id === id)) return;
        
        // Check max limit
        if (max && selectedEmployees.length >= max) {
            alert(`Maximum ${max} employees allowed`);
            return;
        }

        const newSelection = [...selectedEmployees, employee];
        setSelectedEmployees(newSelection);
        onChange(
            newSelection.map(e => e.id),
            newSelection
        );
        setShowAutocomplete(false);
    };

    const handleRemove = (employeeId) => {
        const newSelection = selectedEmployees.filter(e => e.id !== employeeId);
        setSelectedEmployees(newSelection);
        onChange(
            newSelection.map(e => e.id),
            newSelection
        );
    };

    return (
        <div className="employee-select">
            <div className="selected-tags">
                {selectedEmployees.map(employee => (
                    <div key={employee.id} className="employee-tag">
                        <span className="tag-name">{employee.fullName}</span>
                        <span className="tag-role">{employee.role}</span>
                        <button 
                            type="button"
                            className="tag-remove"
                            onClick={() => handleRemove(employee.id)}
                        >
                            ×
                        </button>
                    </div>
                ))}
            </div>

            {(!max || selectedEmployees.length < max) && (
                <div>
                    {!showAutocomplete ? (
                        <button 
                            type="button" 
                            className="btn-add-employee"
                            onClick={() => setShowAutocomplete(true)}
                        >
                            + Add Employee
                        </button>
                    ) : (
                        <EmployeeAutocomplete
                            value={null}
                            onChange={handleAdd}
                            placeholder={placeholder}
                            excludeIds={selectedEmployees.map(e => e.id)}
                            clearOnSelect={true}
                            filterRoles={filterRoles}
                        />
                    )}
                </div>
            )}
        </div>
    );
};