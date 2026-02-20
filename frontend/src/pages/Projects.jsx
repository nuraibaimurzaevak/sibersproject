import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllProjects, deleteProject } from '../services/projectService';
import { ProjectWizard } from '../components/Wizard/ProjectWizard';
import { getCurrentUser } from '../services/authService';
import './Project.css'

/**
 * Projects list page component
 * Displays all projects with search, sort and filter functionality
 * Supports project creation via wizard (Director only) and deletion
 */
export const Projects = () => {
    const navigate = useNavigate();
    const [projects, setProjects] = useState([]);
    const [filteredProjects, setFilteredProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showWizard, setShowWizard] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('name');
    const currentUser = getCurrentUser();

     /**
     * Load all projects from the server
     */
    const loadProjects = async () => {
        setLoading(true);
        try {
            const data = await getAllProjects();
            setProjects(data);
            setFilteredProjects(data);
        } catch (err) {
            setError('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    /**
     * Initial load on component mount
     */
    useEffect(() => {
        loadProjects();
    }, []);

    // Filter and sort projects when dependencies change
    useEffect(() => {
        let result = [...projects];

        // Filter by search query
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(p => 
                p.name?.toLowerCase().includes(query) ||
                p.customerCompany?.toLowerCase().includes(query) ||
                p.executorCompany?.toLowerCase().includes(query) ||
                p.managerName?.toLowerCase().includes(query)
            );
        }

        // Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case 'name':
                    return (a.name || '').localeCompare(b.name || '');
                case 'priority':
                    return (a.priority || 0) - (b.priority || 0);
                case 'startDate':
                    return new Date(a.startDate) - new Date(b.startDate);
                case 'endDate':
                    return new Date(a.endDate) - new Date(b.endDate);
                default:
                    return 0;
            }
        });

        setFilteredProjects(result);
    }, [projects, searchQuery, sortBy]);

    /**
     * Delete project after confirmation
     * Only available to Director role
     */
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this project?')) return;
        
        try {
            await deleteProject(id);
            loadProjects();
        } catch (err) {
            alert('Failed to delete project');
        }
    };

    /**
     * Handle wizard completion - close wizard, reload projects and navigate to new project
     */
    const handleWizardComplete = (project) => {
        setShowWizard(false);
        loadProjects();
        navigate(`/projects/${project.id}`);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString();
    };

    // Only Director can create projects
    const isDirector = currentUser?.roles?.includes('Director');

    return (
        <div className="projects-page">
            <div className="page-header">
                <h1>Projects</h1>
                {isDirector && (
                    <button 
                        className="btn-primary"
                        onClick={() => setShowWizard(true)}
                    >
                        +
                    </button>
                )}
            </div>

            <div className="filters">
                <input
                    type="text"
                    placeholder="Search projects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="filter-input"
                />
                <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="sort-select"
                >
                    <option value="name">Sort by Name</option>
                    <option value="priority">Sort by Priority</option>
                    <option value="startDate">Sort by Start Date</option>
                    <option value="endDate">Sort by End Date</option>
                </select>
            </div>

            {loading ? (
                <div className="loading">Loading projects...</div>
            ) : error ? (
                <div className="error">{error}</div>
            ) : filteredProjects.length === 0 ? (
                <div className="empty">
                    {searchQuery ? 'No projects match your search' : 'No projects found'}
                </div>
            ) : (
                <div className="projects-grid">
                    {filteredProjects.map(project => (
                        <div key={project.id} className="project-card">
                            <div className="project-header">
                                <h3>{project.name}</h3>
                                <span className={`priority-badge priority-${project.priority}`}>
                                    {project.priority}
                                </span>
                            </div>
                            
                            <div className="project-info">
                                <p><strong>Customer:</strong> {project.customerCompany}</p>
                                <p><strong>Executor:</strong> {project.executorCompany}</p>
                                <p><strong>Period:</strong> {formatDate(project.startDate)} - {formatDate(project.endDate)}</p>
                            </div>

                            <div className="project-actions">
                                <button 
                                    className="btn-view"
                                    onClick={() => navigate(`/projects/${project.id}`)}
                                >
                                    View
                                </button>
                                {isDirector && (
                                    <button 
                                        className="btn-delete"
                                        onClick={() => handleDelete(project.id)}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {showWizard && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <ProjectWizard 
                            onComplete={handleWizardComplete}
                            onCancel={() => setShowWizard(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};