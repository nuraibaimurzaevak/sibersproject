import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById, updateProject, addEmployeeToProject, removeEmployeeFromProject } from '../services/projectService';
import { getAllTasks, createTask, updateTask, changeTaskStatus } from '../services/taskService';
import { getAllEmployees, searchEmployees } from '../services/employeeService';
import { getCurrentUser } from '../services/authService';
import { getProjectDocuments, downloadDocument, deleteDocument } from '../services/fileService';
import { TaskList } from '../components/Tasks/TaskList';
import { TaskForm } from '../components/Tasks/TaskForm';
import './ProjectDetails.css';

/**
 * Project detail page component
 * Displays project information, team management, documents and tasks
 * Supports editing for Directors and team/task management for Directors and Project Managers
 */
export const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [isEditingProject, setIsEditingProject] = useState(false);
    const [projectForm, setProjectForm] = useState({
        name: '',
        customerCompany: '',
        executorCompany: '',
        startDate: '',
        endDate: '',
        priority: 5,
        managerId: '',
        employeeIds: []
    });
    
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [showSearchResults, setShowSearchResults] = useState(false);

    const currentUser = getCurrentUser();
    const userRoles = currentUser?.roles || [];
    const isDirector = userRoles.includes('Director');
    const isProjectManager = userRoles.includes('ProjectManager');
    
    const canEditProject = isDirector;
    const canManageTeam = isDirector || isProjectManager;
    const canManageTasks = isDirector || isProjectManager;
    const canManageDocuments = isDirector || isProjectManager;

    /**
     * Load all project data on mount and when project id changes
     */
    useEffect(() => {
        loadData();
    }, [id]);

    /**
     * Load project, tasks, employees and documents in parallel
     */
    const loadData = async () => {
        setLoading(true);
        await Promise.all([loadProject(), loadTasks(), loadEmployees(), loadDocuments()]);
        setLoading(false);
    };

    /**
     * Load project details and populate edit form
     */
    const loadProject = async () => {
        try {
            const data = await getProjectById(id);
            setProject(data);
            setProjectForm({
                name: data.name,
                customerCompany: data.customerCompany,
                executorCompany: data.executorCompany,
                startDate: data.startDate?.split('T')[0],
                endDate: data.endDate?.split('T')[0],
                priority: data.priority,
                managerId: data.managerId,
                employeeIds: data.employees?.map(e => e.id) || []
            });
        } catch (error) {
            console.error('Error loading project:', error);
        }
    };

    /**
     * Load project documents from file service
     */
    const loadDocuments = async () => {
        try {
            const data = await getProjectDocuments(id);
            setDocuments(data || []);
        } catch (error) {
            console.error('Error loading documents:', error);
            setDocuments([]);
        }
    };

    /**
     * Download document as blob and trigger browser download
     */
    const handleDownloadDocument = async (documentId, fileName) => {
        try {
            const blob = await downloadDocument(id, documentId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            alert('Error downloading file: ' + error.message);
        }
    };

    /**
     * Delete document after confirmation and reload document list
     */
    const handleDeleteDocument = async (documentId) => {
        if (!window.confirm('Are you sure you want to delete this file?')) return;
        
        try {
            await deleteDocument(id, documentId);
            await loadDocuments();
        } catch (error) {
            alert('Error deleting file: ' + error.message);
        }
    };

    /**
     * Format file size in bytes to human readable string
     */
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    /**
     * Load all tasks for current project
     */
    const loadTasks = async () => {
        try {
            const data = await getAllTasks(parseInt(id));
            setTasks(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error loading tasks:', error);
            setTasks([]);
        }
    };

    /**
     * Load all employees for manager selection and task assignment
     */
    const loadEmployees = async () => {
        try {
            const data = await getAllEmployees();
            setEmployees(data);
        } catch (error) {
            console.error('Error loading employees:', error);
            setEmployees([]);
        }
    };

    /**
     * Update project with form data
     */
    const handleUpdateProject = async (e) => {
        e.preventDefault();
        try {
            await updateProject(id, {
                ...projectForm,
                priority: parseInt(projectForm.priority),
                managerId: parseInt(projectForm.managerId)
            });
            setIsEditingProject(false);
            await loadProject();
        } catch (error) {
            alert('Error updating project: ' + error.message);
        }
    };

    /**
     * Search employees for adding to project team
     * Filters out already assigned employees and shows only regular employees (Employee role)
     */
    const handleSearch = async (query) => {
        setSearchQuery(query);
        if (query.length < 2) {
            setSearchResults([]);
            setShowSearchResults(false);
            return;
        }
        try {
            const results = await searchEmployees(query);
            // Filter out already assigned employees AND only show regular employees (Employee role)
            const filtered = results.filter(emp => 
                !project?.employees?.some(e => e.id === emp.id) &&
                emp.role === 'Employee'
            );
            setSearchResults(filtered);
            setShowSearchResults(true);
        } catch (error) {
            console.error('Error searching employees:', error);
        }
    };

    /**
     * Add employee to project team
     */
    const handleAddEmployee = async (employeeId) => {
        try {
            await addEmployeeToProject(id, employeeId);
            setSearchQuery('');
            setSearchResults([]);
            setShowSearchResults(false);
            await loadProject();
        } catch (error) {
            alert('Error adding employee: ' + error.message);
        }
    };

    /**
     * Remove employee from project team
     */
    const handleRemoveEmployee = async (employeeId) => {
        try {
            await removeEmployeeFromProject(id, employeeId);
            await loadProject();
        } catch (error) {
            alert('Error removing employee: ' + error.message);
        }
    };

    /**
     * Create new task for current project
     */
    const handleCreateTask = async (taskData) => {
        try {
            await createTask({
                ...taskData,
                projectId: parseInt(id)
            });
            setShowTaskForm(false);
            await loadTasks();
        } catch (error) {
            console.error('Error creating task:', error);
            alert('Error creating task: ' + error.message);
        }
    };

    /**
     * Update existing task
     */
    const handleUpdateTask = async (taskData) => {
        try {
            await updateTask(editingTask.id, {
                ...taskData,
                projectId: parseInt(id)
            });
            setEditingTask(null);
            setShowTaskForm(false);
            await loadTasks();
        } catch (error) {
            console.error('Error updating task:', error);
            alert('Error updating task: ' + error.message);
        }
    };

    /**
     * Change task status and reload task list
     */
    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await changeTaskStatus(taskId, parseInt(newStatus));
            loadTasks();
        } catch (error) {
            console.error('Error changing status:', error);
        }
    };

    /**
     * Open task creation form
     */
    const openCreateForm = () => {
        setEditingTask(null);
        setShowTaskForm(true);
    };

    if (loading) return <div className="loading">Loading...</div>;
    if (!project) return <div className="error">Project not found</div>;

    return (
        <div className="project-detail-page">
            <div className="project-header-section">
                <button className="btn-back" onClick={() => navigate('/projects')}>
                    ← Back to Projects
                </button>
                <h1>{project.name}</h1>
                <div className="project-meta">
                    <span className={`priority-badge priority-${project.priority}`}>
                        Priority: {project.priority}
                    </span>
                    <span className="project-dates">
                        {new Date(project.startDate).toLocaleDateString()} - {new Date(project.endDate).toLocaleDateString()}
                    </span>
                </div>
                {canEditProject && (
                    <div className="project-actions">
                        <button className="btn-secondary" onClick={() => setIsEditingProject(true)}>
                            Edit Project
                        </button>
                    </div>
                )}
            </div>

            {isEditingProject && canEditProject && (
                <div className="modal-overlay" onClick={() => setIsEditingProject(false)}>
                    <div className="modal-content project-edit-form" onClick={(e) => e.stopPropagation()}>
                        <h3>Edit Project</h3>
                        <form onSubmit={handleUpdateProject}>
                            <div className="form-group">
                                <label>Project Name *</label>
                                <input
                                    type="text"
                                    value={projectForm.name}
                                    onChange={(e) => setProjectForm({...projectForm, name: e.target.value})}
                                    required
                                />
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Customer Company *</label>
                                    <input
                                        type="text"
                                        value={projectForm.customerCompany}
                                        onChange={(e) => setProjectForm({...projectForm, customerCompany: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Executor Company *</label>
                                    <input
                                        type="text"
                                        value={projectForm.executorCompany}
                                        onChange={(e) => setProjectForm({...projectForm, executorCompany: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Start Date *</label>
                                    <input
                                        type="date"
                                        value={projectForm.startDate}
                                        onChange={(e) => setProjectForm({...projectForm, startDate: e.target.value})}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date *</label>
                                    <input
                                        type="date"
                                        value={projectForm.endDate}
                                        onChange={(e) => setProjectForm({...projectForm, endDate: e.target.value})}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Priority (1-10)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={projectForm.priority}
                                        onChange={(e) => setProjectForm({...projectForm, priority: e.target.value})}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Manager *</label>
                                    <select
                                        value={projectForm.managerId}
                                        onChange={(e) => setProjectForm({...projectForm, managerId: e.target.value})}
                                        required
                                    >
                                        <option value="">Select Manager</option>
                                        {employees
                                            .filter(emp => emp.role === 'ProjectManager' || emp.role === 'Director')
                                            .map(emp => (
                                                <option key={emp.id} value={emp.id}>
                                                    {emp.fullName} ({emp.role})
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-actions">
                                <button type="button" className="btn-cancel" onClick={() => setIsEditingProject(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="project-info-grid">
                <div className="info-card">
                    <h3>Customer</h3>
                    <p>{project.customerCompany}</p>
                </div>
                <div className="info-card">
                    <h3>Executor</h3>
                    <p>{project.executorCompany}</p>
                </div>
                <div className="info-card">
                    <h3>Manager</h3>
                    <p>{project.managerName}</p>
                </div>
            </div>

            <div className="project-team">
                <h3>Team Members</h3>
                {canManageTeam ? (
                    <div className="team-edit">
                        <div className="current-team">
                            {project.employees?.map(emp => (
                                <span key={emp.id} className="team-member">
                                    {emp.fullName}
                                    <button 
                                        className="btn-remove-member"
                                        onClick={() => handleRemoveEmployee(emp.id)}
                                        title="Remove from project"
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                        </div>
                        
                        <div className="add-member-section">
                            <h4>Add Team Member:</h4>
                            <div className="employee-search">
                                <input
                                    type="text"
                                    placeholder="Search employees..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="search-input"
                                />
                                {showSearchResults && searchResults.length > 0 && (
                                    <div className="search-results-dropdown">
                                        {searchResults.map(emp => (
                                            <div
                                                key={emp.id}
                                                className="search-result-item"
                                                onClick={() => handleAddEmployee(emp.id)}
                                            >
                                                <span className="employee-name">{emp.fullName}</span>
                                                <span className="employee-email">{emp.email}</span>
                                                <button className="btn-add">+</button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {showSearchResults && searchResults.length === 0 && searchQuery.length >= 2 && (
                                    <div className="search-results-dropdown">
                                        <div className="no-results">No employees found</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="team-list">
                        {project.employees?.map(emp => (
                            <span key={emp.id} className="team-member">
                                {emp.fullName}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            <div className="project-documents">
                <h3>Project Documents ({documents.length})</h3>
                {documents.length === 0 ? (
                    <p className="no-documents">No documents uploaded</p>
                ) : (
                    <div className="documents-list">
                        {documents.map(doc => (
                            <div key={doc.id} className="document-item">
                                <div className="document-info">
                                    <span className="document-icon">📄</span>
                                    <div className="document-details">
                                        <span className="document-name">{doc.fileName}</span>
                                        <span className="document-meta">
                                            {formatFileSize(doc.fileSize)} • {new Date(doc.uploadedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </div>
                                <div className="document-actions">
                                    <button 
                                        className="btn-download"
                                        onClick={() => handleDownloadDocument(doc.id, doc.fileName)}
                                        title="Download"
                                    >
                                        ⬇️ Download
                                    </button>
                                    {canManageDocuments && (
                                        <button 
                                            className="btn-delete"
                                            onClick={() => handleDeleteDocument(doc.id)}
                                            title="Delete"
                                        >
                                            🗑️ Delete
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="tasks-section">
                <div className="tasks-header">
                    <h2>Tasks ({tasks.length})</h2>
                    {canManageTasks && (
                        <button className="btn-primary" onClick={openCreateForm}>
                            +
                        </button>
                    )}
                </div>

                {showTaskForm && (
                    <TaskForm
                        employees={employees}
                        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
                        onCancel={() => {
                            setShowTaskForm(false);
                            setEditingTask(null);
                        }}
                        initialData={editingTask}
                    />
                )}

                <TaskList 
                    tasks={tasks}
                    onStatusChange={handleStatusChange}
                    isManager={canManageTasks}
                    currentUser={currentUser}
                />
            </div>
        </div>
    );
};