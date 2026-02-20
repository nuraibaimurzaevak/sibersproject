import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllEmployees, deleteEmployee, updateEmployee, createEmployee } from '../services/employeeService';
import { getCurrentUser } from '../services/authService';
import './Employee.css';

/**
 * Employees management page component
 * Displays list of employees with search, create, edit and delete functionality
 * Only accessible to Director role for management operations
 */
export const Employees = () => {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [filteredEmployees, setFilteredEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [createForm, setCreateForm] = useState({
        firstName: '',
        lastName: '',
        middleName: '',
        email: '',
        password: '',
        role: 'Employee'
    });
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    
    const currentUser = getCurrentUser();
    const isDirector = currentUser?.roles?.includes('Director');

     /**
     * Load all employees from the server
     * Updates both employees and filteredEmployees state
     */
    const loadEmployees = async () => {
        setLoading(true);
        try {
            const data = await getAllEmployees();
            setEmployees(data);
            setFilteredEmployees(data);
        } catch (err) {
            console.error('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };
     /**
     * Initial load on component mount
     */
    useEffect(() => {
        loadEmployees();
    }, []);

    /**
     * Filter and sort employees when search query or employee list changes
     * Filters by full name or email, sorts by last name
     */
    useEffect(() => {
        let result = [...employees];
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(e => 
                e.fullName?.toLowerCase().includes(query) ||
                e.email?.toLowerCase().includes(query)
            );
        }
        result.sort((a, b) => (a.lastName || '').localeCompare(b.lastName || ''));
        setFilteredEmployees(result);
    }, [employees, searchQuery]);

     /**
     * Delete employee after confirmation
     */
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this employee?')) return;
        try {
            await deleteEmployee(id);
            loadEmployees();
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Failed to delete employee';
            alert(errorMessage);
        }
    };

    /**
     * Start editing employee - populate edit form with employee data
     */

    const startEdit = (emp) => {
        console.log('startEdit called for:', emp.id, emp.fullName);
        setEditingId(emp.id);
        setEditForm({
            firstName: emp.firstName,
            lastName: emp.lastName,
            middleName: emp.middleName || '',
            email: emp.email,
            role: emp.role || 'Employee',
            password: ''
        });
    };

    /**
     * Cancel editing and clear edit form
     */
    const cancelEdit = () => {
        console.log('cancelEdit called');
        setEditingId(null);
        setEditForm({});
    };

    /**
     * Save edited employee data
     * Only sends password if it was changed (not empty)
     */
    const saveEdit = async (id) => {
        console.log('=== saveEdit START ===');
        console.log('ID:', id);
        console.log('editForm:', editForm);
        
        try {
            const updateData = {
                firstName: editForm.firstName,
                lastName: editForm.lastName,
                middleName: editForm.middleName,
                email: editForm.email,
                role: editForm.role
            };
            
            if (editForm.password && editForm.password.trim() !== '') {
                updateData.password = editForm.password;
                console.log('Password will be updated:', editForm.password);
            } else {
                console.log('Password will NOT be updated (empty)');
            }
            
            console.log('Calling updateEmployee...');
            
            const result = await updateEmployee(id, updateData);
            console.log('Update successful, result:', result);
            
            setEditingId(null);
            loadEmployees();
            alert('Employee updated successfully');
        } catch (err) {
            console.error('=== saveEdit ERROR ===');
            console.error('Error:', err);
            console.error('Error response:', err.response);
            alert('Failed to update employee: ' + (err.response?.data?.message || err.message));
        }
        
        console.log('=== saveEdit END ===');
    };

    /**
     * Create new employee from form data
     * Resets form and reloads employee list on success
     */
    const handleCreate = async () => {
        try {
            await createEmployee(createForm);
            setShowCreateForm(false);
            setCreateForm({
                firstName: '',
                lastName: '',
                middleName: '',
                email: '',
                password: '',
                role: 'Employee'
            });
            loadEmployees();
        } catch (err) {
            alert('Failed to create employee: ' + (err.response?.data?.message || err.message));
        }
    };

    /**
     * Open employee details modal
     */
    const openModal = (emp) => {
        setSelectedEmployee(emp);
    };

    /**
     * Close employee details modal
     */
    const closeModal = () => {
        setSelectedEmployee(null);
    };

    /**
     * Handle click on modal overlay - close if clicked outside content
     */
    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="employees-page">
            <div className="page-header">
                <h1>Employees</h1>
                {isDirector && (
                    <button className="btn-primary" onClick={() => setShowCreateForm(true)}>
                        +
                    </button>
                )}
            </div>

            <div className="filters">
                <input
                    type="text"
                    placeholder="Search employees..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="filter-input"
                />
            </div>

            {showCreateForm && (
                <div className="create-form">
                    <h3>New Employee</h3>
                    <div className="form-row">
                        <input
                            placeholder="First Name"
                            value={createForm.firstName}
                            onChange={(e) => setCreateForm({...createForm, firstName: e.target.value})}
                        />
                        <input
                            placeholder="Last Name"
                            value={createForm.lastName}
                            onChange={(e) => setCreateForm({...createForm, lastName: e.target.value})}
                        />
                    </div>
                    <input
                        placeholder="Middle Name"
                        value={createForm.middleName}
                        onChange={(e) => setCreateForm({...createForm, middleName: e.target.value})}
                    />
                    <input
                        placeholder="Email"
                        type="email"
                        value={createForm.email}
                        onChange={(e) => setCreateForm({...createForm, email: e.target.value})}
                    />
                    <input
                        placeholder="Password (min 6 chars)"
                        type="password"
                        value={createForm.password}
                        onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                    />
                    <select
                        value={createForm.role}
                        onChange={(e) => setCreateForm({...createForm, role: e.target.value})}
                    >
                        <option value="Employee">Employee</option>
                        <option value="ProjectManager">Project Manager</option>
                        <option value="Director">Director</option>
                    </select>
                    <div className="form-actions">
                        <button className="btn-cancel" onClick={() => setShowCreateForm(false)}>Cancel</button>
                        <button className="btn-primary" onClick={handleCreate}>Create</button>
                    </div>
                </div>
            )}

            {selectedEmployee && (
                <div className="modal-overlay" onClick={handleOverlayClick}>
                    <div className="modal-content">
                        <button className="modal-close" onClick={closeModal}>×</button>
                        <div className="modal-header">
                            <h2>Employee Information</h2>
                        </div>
                        <div className="modal-body">
                            <div className="info-row">
                                <span className="info-label">Full Name:</span>
                                <span className="info-value">{selectedEmployee.fullName}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Last Name:</span>
                                <span className="info-value">{selectedEmployee.lastName}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">First Name:</span>
                                <span className="info-value">{selectedEmployee.firstName}</span>
                            </div>
                            {selectedEmployee.middleName && (
                                <div className="info-row">
                                    <span className="info-label">Middle Name:</span>
                                    <span className="info-value">{selectedEmployee.middleName}</span>
                                </div>
                            )}
                            <div className="info-row">
                                <span className="info-label">Email:</span>
                                <span className="info-value">{selectedEmployee.email}</span>
                            </div>
                            <div className="info-row">
                                <span className="info-label">Role:</span>
                                <span className={`info-value role-badge ${selectedEmployee.role?.toLowerCase()}`}>
                                    {selectedEmployee.role}
                                </span>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-primary" onClick={closeModal}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {filteredEmployees.length === 0 ? (
                <div className="empty">No employees found</div>
            ) : (
                <div className="employees-list">
                    {filteredEmployees.map(emp => (
                        <div 
                            key={emp.id} 
                            className="employee-card"
                            onClick={() => openModal(emp)}
                        >
                            {editingId === emp.id ? (
                                <div className="edit-form" onClick={(e) => e.stopPropagation()}>
                                    <div className="form-row">
                                        <input
                                            value={editForm.firstName}
                                            onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                                            placeholder="First Name"
                                        />
                                        <input
                                            value={editForm.lastName}
                                            onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                                            placeholder="Last Name"
                                        />
                                    </div>
                                    <input
                                        value={editForm.middleName}
                                        onChange={(e) => setEditForm({...editForm, middleName: e.target.value})}
                                        placeholder="Middle Name"
                                    />
                                    <input
                                        value={editForm.email}
                                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                        placeholder="Email"
                                        type="email"
                                    />
                                    <input
                                        value={editForm.password}
                                        onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                                        placeholder="New Password (leave empty to keep current)"
                                        type="password"
                                    />
                                    <select
                                        value={editForm.role}
                                        onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                                    >
                                        <option value="Employee">Employee</option>
                                        <option value="ProjectManager">Project Manager</option>
                                        <option value="Director">Director</option>
                                    </select>
                                    <div className="form-actions">
                                        <button className="btn-cancel" onClick={cancelEdit}>Cancel</button>
                                        <button 
                                            className="btn-primary" 
                                            onClick={() => {
                                                console.log('Save button clicked for emp.id:', emp.id);
                                                saveEdit(emp.id);
                                            }}
                                        >
                                            Save
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="employee-info">
                                        <h3>{emp.fullName}</h3>
                                        <p>{emp.email}</p>
                                        <span className="role-badge">{emp.role}</span>
                                    </div>
                                    {isDirector && (
                                        <div className="employee-actions" onClick={(e) => e.stopPropagation()}>
                                            <button className="btn-edit" onClick={() => startEdit(emp)}>Edit</button>
                                            <button className="btn-delete" onClick={() => handleDelete(emp.id)}>Delete</button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};