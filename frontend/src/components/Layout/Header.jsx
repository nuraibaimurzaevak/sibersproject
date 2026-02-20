import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getCurrentUser, logout } from '../../services/authService';
import './Header.css';


/**
 * Application header component with navigation and user info
 * Shows different navigation options based on user role
 * Director can switch between Projects and Employees pages
 * Other users only see Projects navigation
 */

export const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getCurrentUser();

    /**
     * Handle user logout
     * Clears auth data and redirects to login page
     */

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Don't render header if user is not authenticated
    if (!user) return null;

     // Check if user has Director role for admin navigation
    const isDirector = user.roles?.includes('Director');
    
    const isProjectsPage = location.pathname.startsWith('/projects');
    const isEmployeesPage = location.pathname.startsWith('/employees');

    return (
        <header className="app-header">
            <div className="header-content">
                <h1 className="logo" onClick={() => navigate('/projects')}>
                    Sibers PM
                </h1>
                <nav className="header-nav">
                     {/* Employees button only visible to Director on Projects page */}
                    {isProjectsPage && isDirector && (
                        <button onClick={() => navigate('/employees')}>
                            Employees
                        </button>
                    )}
                    {isEmployeesPage && isDirector && (
                        <button onClick={() => navigate('/projects')}>
                            Projects
                        </button>
                    )}
                     {/* Projects button for Director on Employees page */}
                    {isEmployeesPage && !isDirector && (
                        <button onClick={() => navigate('/projects')}>
                            Projects
                        </button>
                    )}
                </nav>
                <div className="user-info">
                    <span className="user-name">{user.email}</span>
                    <span className="user-role">({user.roles?.[0] || 'User'})</span>
                    <button className="btn-logout" onClick={handleLogout} title="Logout">
                        →]
                    </button>
                </div>
            </div>
        </header>
    );
};