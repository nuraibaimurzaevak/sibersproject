import React, { useState } from 'react';
import { EmployeeAutocomplete } from '../Common/EmployeeAutocomplete';
import { EmployeeSelect } from '../Common/EmployeeSelect';
import { FileUploader } from '../Common/FileUploader';
import { createProject } from '../../services/projectService';
import { uploadFiles } from '../../services/fileService';
import './ProjectWizard.css';

/**
 * Wizard steps enumeration
 */
const WizardStep = {
    BASIC_INFO: 1,
    COMPANIES: 2,
    MANAGER: 3,
    EXECUTORS: 4,
    DOCUMENTS: 5
};

/**
 * Project creation wizard component
 * 5-step wizard for creating projects with validation
 * Steps: Basic Info -> Companies -> Manager -> Executors -> Documents
 */
export const ProjectWizard = ({ onComplete, onCancel }) => {
    const [currentStep, setCurrentStep] = useState(WizardStep.BASIC_INFO);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});

    // Form data state
    const [formData, setFormData] = useState({
        // Step 1: Basic Info
        name: '',
        startDate: '',
        endDate: '',
        priority: 5,
        
        // Step 2: Companies
        customerCompany: '',
        executorCompany: '',
        
        // Step 3: Manager
        managerId: null,
        manager: null,
        
        // Step 4: Executors
        employeeIds: [],
        employees: [],
        
        // Step 5: Documents
        files: []
    });

    const updateFormData = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) {
            setFieldErrors(prev => ({ ...prev, [field]: null }));
        }
        if (field === 'startDate' || field === 'endDate') {
            validateDates(field === 'startDate' ? value : formData.startDate, 
                         field === 'endDate' ? value : formData.endDate);
        }
    };

    /**
     * Validate date range logic
     * Ensures end date is after start date and start date is not in the past
     */
    const validateDates = (start, end) => {
        const errors = {};
        
        if (start && end) {
            const startDate = new Date(start);
            const endDate = new Date(end);
            
            if (endDate <= startDate) {
                errors.endDate = 'End date must be after start date';
            }
            
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (startDate < today) {
                errors.startDate = 'Start date cannot be in the past';
            }
        }
        
        setFieldErrors(prev => ({ ...prev, ...errors }));
        return Object.keys(errors).length === 0;
    };

    /**
     * Validate current step data before proceeding
     */
    const validateStep = (step) => {
        switch (step) {
            case WizardStep.BASIC_INFO:
                if (!formData.name.trim()) return 'Project name is required';
                if (!formData.startDate) return 'Start date is required';
                if (!formData.endDate) return 'End date is required';
                
                const startDate = new Date(formData.startDate);
                const endDate = new Date(formData.endDate);
                
                if (isNaN(startDate.getTime())) return 'Invalid start date';
                if (isNaN(endDate.getTime())) return 'Invalid end date';
                
                if (endDate <= startDate) {
                    return 'End date must be after start date';
                }
                
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                if (startDate < today) {
                    return 'Start date cannot be in the past';
                }
                
                return null;
                
            case WizardStep.COMPANIES:
                if (!formData.customerCompany.trim()) return 'Customer company is required';
                if (!formData.executorCompany.trim()) return 'Executor company is required';
                return null;
                
            case WizardStep.MANAGER:
                if (!formData.managerId) return 'Project manager is required';
                return null;
                
            case WizardStep.EXECUTORS:
                // Executors are optional
                return null;
                
            default:
                return null;
        }
    };

    /**
     * Handle next step navigation with validation
     */
    const handleNext = () => {
        const validationError = validateStep(currentStep);
        if (validationError) {
            setError(validationError);
            return;
        }
        
        if (fieldErrors.startDate || fieldErrors.endDate) {
            setError('Please fix date errors before continuing');
            return;
        }
        
        setError(null);
        setCurrentStep(prev => prev + 1);
    };

    /**
     * Handle previous step navigation
     */
    const handleBack = () => {
        setError(null);
        setCurrentStep(prev => prev - 1);
    };

    /**
     * Submit project creation with file upload
     * Creates project first, then uploads documents if any
     */
    const handleSubmit = async () => {
        const validationError = validateStep(WizardStep.BASIC_INFO);
        if (validationError) {
            setError(validationError);
            setCurrentStep(WizardStep.BASIC_INFO);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Create project
            const projectData = {
                name: formData.name,
                startDate: formData.startDate,
                endDate: formData.endDate,
                priority: parseInt(formData.priority),
                customerCompany: formData.customerCompany,
                executorCompany: formData.executorCompany,
                managerId: formData.managerId,
                employeeIds: formData.employeeIds
            };

            const createdProject = await createProject(projectData);

            // Upload files if any
            if (formData.files.length > 0) {
                await uploadFiles(createdProject.id, formData.files);
            }

            onComplete?.(createdProject);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create project');
        } finally {
            setLoading(false);
        }
    };

    /**
     * Render current step content
     */
    const renderStep = () => {
        switch (currentStep) {
            case WizardStep.BASIC_INFO:
                return (
                    <div className="wizard-step">
                        <h3>Basic Information</h3>
                        <div className="form-group">
                            <label>Project Name *</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => updateFormData('name', e.target.value)}
                                placeholder="Enter project name"
                                className={!formData.name.trim() && error ? 'error' : ''}
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Start Date *</label>
                                <input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => updateFormData('startDate', e.target.value)}
                                    className={fieldErrors.startDate ? 'error' : ''}
                                    min={new Date().toISOString().split('T')[0]} 
                                />
                                {fieldErrors.startDate && (
                                    <span className="field-error">{fieldErrors.startDate}</span>
                                )}
                            </div>
                            <div className="form-group">
                                <label>End Date *</label>
                                <input
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) => updateFormData('endDate', e.target.value)}
                                    className={fieldErrors.endDate ? 'error' : ''}
                                    min={formData.startDate || new Date().toISOString().split('T')[0]} 
                                    disabled={!formData.startDate} 
                                />
                                {fieldErrors.endDate && (
                                    <span className="field-error">{fieldErrors.endDate}</span>
                                )}
                            </div>
                        </div>
                       
                        <div className="form-group">
                            <label>Priority (1-10) *</label>
                            <input
                                type="number"
                                min="1"
                                max="10"
                                value={formData.priority}
                                onChange={(e) => updateFormData('priority', e.target.value)}
                            />
                        </div>
                    </div>
                );

            case WizardStep.COMPANIES:
                return (
                    <div className="wizard-step">
                        <h3>Company Information</h3>
                        <div className="form-group">
                            <label>Customer Company *</label>
                            <input
                                type="text"
                                value={formData.customerCompany}
                                onChange={(e) => updateFormData('customerCompany', e.target.value)}
                                placeholder="Enter customer company name"
                            />
                        </div>
                        <div className="form-group">
                            <label>Executor Company *</label>
                            <input
                                type="text"
                                value={formData.executorCompany}
                                onChange={(e) => updateFormData('executorCompany', e.target.value)}
                                placeholder="Enter executor company name"
                            />
                        </div>
                    </div>
                );

            case WizardStep.MANAGER:
                return (
                    <div className="wizard-step">
                        <h3>Project Manager</h3>
                        <div className="form-group">
                            <label>Select Manager *</label>
                            <EmployeeAutocomplete
                                value={formData.managerId}
                                onChange={(id, employee) => {
                                    updateFormData('managerId', id);
                                    updateFormData('manager', employee);
                                }}
                                placeholder="Search for manager..."
                                filterRoles={['ProjectManager', 'Director']} 
                            />
                            {formData.manager && (
                                <div className="selected-info">
                                    Selected: {formData.manager.fullName} ({formData.manager.role})
                                </div>
                            )}
                        </div>
                    </div>
                );

            case WizardStep.EXECUTORS:
                return (
                    <div className="wizard-step">
                        <h3>Project Executors</h3>
                        <div className="form-group">
                            <label>Add Executors</label>
                            <EmployeeSelect
                                value={formData.employeeIds}
                                onChange={(ids, employees) => {
                                    updateFormData('employeeIds', ids);
                                    updateFormData('employees', employees);
                                }}
                                placeholder="Search and add employees..."
                                filterRoles={['Employee']} 
                                excludeIds={[formData.managerId]} 
                            />
                        </div>
                        <p className="hint">
                            You can add multiple executors. They will be assigned to the project.
                        </p>
                    </div>
                );

            case WizardStep.DOCUMENTS:
                return (
                    <div className="wizard-step">
                        <h3>Project Documents</h3>
                        <div className="form-group">
                            <label>Upload Documents</label>
                            <FileUploader
                                onFilesSelected={(files) => updateFormData('files', files)}
                                multiple={true}
                                maxSize={10}
                            />
                        </div>
                    </div>
                );

            default:
                return null;
        }
    };

    /**
     * Check if user can proceed to next step
     * Validates required fields for current step
     */
    const canProceed = () => {
        if (currentStep === WizardStep.BASIC_INFO) {
            if (!formData.name.trim() || !formData.startDate || !formData.endDate) return false;
            if (fieldErrors.startDate || fieldErrors.endDate) return false;
        }
        return true;
    };

    return (
        <div className="project-wizard">
            <div className="wizard-header">
                <h2>Create New Project</h2>
                <div className="step-indicator">
                    Step {currentStep} of 5
                </div>
            </div>

            <div className="wizard-progress">
                {[1, 2, 3, 4, 5].map(step => (
                    <div
                        key={step}
                        className={`progress-step ${step === currentStep ? 'active' : ''} ${step < currentStep ? 'completed' : ''}`}
                    >
                        {step}
                    </div>
                ))}
            </div>

            {error && (
                <div className="wizard-error">{error}</div>
            )}

            <div className="wizard-content">
                {renderStep()}
            </div>

            <div className="wizard-actions">
                {currentStep > 1 && (
                    <button 
                        type="button" 
                        className="btn-secondary"
                        onClick={handleBack}
                        disabled={loading}
                    >
                        Back
                    </button>
                )}
                
                {currentStep < 5 ? (
                    <button 
                        type="button" 
                        className="btn-primary"
                        onClick={handleNext}
                        disabled={!canProceed() || loading}
                    >
                        Next
                    </button>
                ) : (
                    <button 
                        type="button" 
                        className="btn-primary"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? 'Creating...' : 'Create'}
                    </button>
                )}
                
                <button 
                    type="button" 
                    className="btn-cancel"
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};