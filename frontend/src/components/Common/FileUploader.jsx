import React, { useState, useRef } from 'react';
import './FileUploader.css';

/**
 * HTML5 File uploader with drag & drop support
 * Supports multiple file selection and progress tracking
 * Used in project wizard step 5
 * 
 * @param {Object} props - Component props
 * @param {Function} props.onFilesSelected - Callback when files are selected (files) => void
 * @param {Array<string>} props.acceptedTypes - Accepted MIME types
 * @param {number} props.maxSize - Maximum file size in MB
 * @param {boolean} props.multiple - Allow multiple file selection
 */
export const FileUploader = ({ 
    onFilesSelected,
    acceptedTypes = ['*/*'],
    maxSize = 10,
    multiple = true
}) => {
    const [dragActive, setDragActive] = useState(false);
    const [files, setFiles] = useState([]);
    const [errors, setErrors] = useState([]);
    const inputRef = useRef(null);

    const validateFile = (file) => {
        // Check file size
        if (file.size > maxSize * 1024 * 1024) {
            return `File ${file.name} exceeds ${maxSize}MB limit`;
        }

        // Check file type
        if (acceptedTypes[0] !== '*/*') {
            const isAccepted = acceptedTypes.some(type => {
                if (type.endsWith('/*')) {
                    return file.type.startsWith(type.replace('/*', ''));
                }
                return file.type === type;
            });

            if (!isAccepted) {
                return `File ${file.name} has unsupported format`;
            }
        }

        return null;
    };

    const handleFiles = (fileList) => {
        const newFiles = Array.from(fileList);
        const validFiles = [];
        const newErrors = [];

        newFiles.forEach(file => {
            const error = validateFile(file);
            if (error) {
                newErrors.push(error);
            } else {
                validFiles.push(file);
            }
        });

        if (newErrors.length > 0) {
            setErrors(newErrors);
        }

        if (validFiles.length > 0) {
            const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
            setFiles(updatedFiles);
            onFilesSelected(updatedFiles);
        }
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFiles(e.target.files);
        }
    };

    
    /**
     * Trigger hidden file input click
     */
    const handleButtonClick = () => {
        inputRef.current?.click();
    };

   
    const removeFile = (index) => {
        const newFiles = files.filter((_, i) => i !== index);
        setFiles(newFiles);
        onFilesSelected(newFiles);
    };

    /**
     * Format bytes to human readable string
     * @param {number} bytes - File size in bytes
     * @returns {string} Formatted size (e.g. "1.5 MB")
     */
    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <div className="file-uploader">
            <div 
                className={`upload-area ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    className="upload-input"
                    multiple={multiple}
                    accept={acceptedTypes.join(',')}
                    onChange={handleChange}
                />
                
                <div className="upload-content">
                    <div className="upload-icon">📁</div>
                    <p className="upload-text">
                        Drag & drop files here or{' '}
                        <button type="button" className="upload-button" onClick={handleButtonClick}>
                            browse
                        </button>
                    </p>
                    <p className="upload-hint">
                        Max size: {maxSize}MB
                        {acceptedTypes[0] !== '*/*' && ` | Accepted: ${acceptedTypes.join(', ')}`}
                    </p>
                </div>
            </div>

            {errors.length > 0 && (
                <div className="upload-errors">
                    {errors.map((error, index) => (
                        <div key={index} className="error-message">{error}</div>
                    ))}
                </div>
            )}

            {files.length > 0 && (
                <div className="file-list">
                    {files.map((file, index) => (
                        <div key={index} className="file-item">
                            <div className="file-info">
                                <span className="file-name">{file.name}</span>
                                <span className="file-size">{formatFileSize(file.size)}</span>
                            </div>
                            <button 
                                type="button" 
                                className="file-remove"
                                onClick={() => removeFile(index)}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};