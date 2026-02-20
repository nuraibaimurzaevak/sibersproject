import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Login } from './pages/Login';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetails';
import { TaskDetail } from './pages/TaskDetails';
import { getCurrentUser, isAuthenticated } from './services/authService';
import { Header } from './components/Layout/Header';
import { Employees } from './pages/Employee';
import './App.css';

/**
 * Protected route wrapper - redirects to login if not authenticated
 * Shows loading state while checking authentication
 */
const ProtectedRoute = ({ children }) => {
    const [isAuth, setIsAuth] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const checkAuth = () => {
            const auth = isAuthenticated();
            setIsAuth(auth);
        };
        checkAuth();
    }, []);

    if (isAuth === null) {
        return <div>Loading...</div>;
    }

    if (!isAuth) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

/**
 * Public route wrapper - redirects to projects if already authenticated
 * Prevents authenticated users from accessing login page
 */
const PublicRoute = ({ children }) => {
    const [isAuth, setIsAuth] = useState(null);

    useEffect(() => {
        const checkAuth = () => {
            const auth = isAuthenticated();
            setIsAuth(auth);
        };
        checkAuth();
    }, []);

    if (isAuth === null) {
        return <div>Loading...</div>;
    }

    if (isAuth) {
        return <Navigate to="/projects" replace />;
    }

    return children;
};

/**
 * Main application component with routing configuration
 * Defines protected and public routes for the application
 */
function App() {
    return (
        <div className="app">
            <Header />
            <main className="main-content">
                <Routes>
                    <Route 
                        path="/login" 
                        element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        } 
                    />
                    <Route 
                        path="/projects" 
                        element={
                            <ProtectedRoute>
                                <Projects />
                            </ProtectedRoute>
                        } 
                    />

                    <Route 
    path="/employees" 
    element={
        <ProtectedRoute>
            <Employees />
        </ProtectedRoute>
    } 
/>
                    <Route 
                        path="/projects/:id" 
                        element={
                            <ProtectedRoute>
                                <ProjectDetail />
                            </ProtectedRoute>
                        } 
                    />
                    <Route 
                        path="/tasks/:id" 
                        element={
                            <ProtectedRoute>
                                <TaskDetail />
                            </ProtectedRoute>
                        } 
                    />
                    <Route path="/" element={<Navigate to="/login" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;