import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../services/authService';
import './Login.css';

/**
 * Login and registration page
 * Handles user authentication and new user registration
 * Registration includes first name, last name, middle name, email, password, and role
 */
export const Login = () => {
    const navigate = useNavigate();
    const [isRegistering, setIsRegistering] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Login form state
    const [loginData, setLoginData] = useState({
        email: '',
        password: ''
    });

    // Registration form state
    const [registerData, setRegisterData] = useState({
        firstName: '',
        lastName: '',
        middleName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Employee'
    });

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await login(loginData.email, loginData.password);
            navigate('/projects');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Validation
        if (registerData.password !== registerData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (registerData.password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
        }

        try {
            await register({
                firstName: registerData.firstName,
                lastName: registerData.lastName,
                middleName: registerData.middleName,
                email: registerData.email,
                password: registerData.password,
                role: registerData.role
            });
            
            // Auto login after registration
            await login(registerData.email, registerData.password);
            navigate('/projects');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <h1>Sibers Project Management</h1>
                
                {error && (
                    <div className="error-message">{error}</div>
                )}

                {!isRegistering ? (
                    <form onSubmit={handleLogin} className="login-form">
                        <h2>Login</h2>
                        <div className="form-group">
                            <label>Email</label>
                            <input
                                type="email"
                                value={loginData.email}
                                onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={loginData.password}
                                onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                                required
                            />
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? '...' : 'Login'}
                        </button>
                        <p className="toggle-text">
                            Don't have an account?{' '}
                            <button type="button" className="link-button" onClick={() => setIsRegistering(true)}>
                                Register
                            </button>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="register-form">
                        <h2>Register</h2>
                        <div className="form-row">
                            <div className="form-group">
                                <label>First Name *</label>
                                <input
                                    type="text"
                                    value={registerData.firstName}
                                    onChange={(e) => setRegisterData({...registerData, firstName: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Last Name *</label>
                                <input
                                    type="text"
                                    value={registerData.lastName}
                                    onChange={(e) => setRegisterData({...registerData, lastName: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Middle Name</label>
                            <input
                                type="text"
                                value={registerData.middleName}
                                onChange={(e) => setRegisterData({...registerData, middleName: e.target.value})}
                            />
                        </div>
                        <div className="form-group">
                            <label>Email *</label>
                            <input
                                type="email"
                                value={registerData.email}
                                onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                                required
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Password *</label>
                                <input
                                    type="password"
                                    value={registerData.password}
                                    onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                                    required
                                    minLength={6}
                                />
                            </div>
                            <div className="form-group">
                                <label>Confirm Password *</label>
                                <input
                                    type="password"
                                    value={registerData.confirmPassword}
                                    onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Role *</label>
                            <select
                                value={registerData.role}
                                onChange={(e) => setRegisterData({...registerData, role: e.target.value})}
                                required
                            >
                                <option value="Employee">Employee</option>
                                <option value="ProjectManager">Project Manager</option>
                                <option value="Director">Director</option>
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" disabled={loading}>
                            {loading ? 'Registering...' : 'Register'}
                        </button>
                        <p className="toggle-text">
                            Already have an account?{' '}
                            <button type="button" className="link-button" onClick={() => setIsRegistering(false)}>
                                Login
                            </button>
                        </p>
                    </form>
                )}
            </div>
        </div>
    );
};