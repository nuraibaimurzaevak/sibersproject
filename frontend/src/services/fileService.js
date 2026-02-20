/**
 * File upload service for project documents
 * Handles multipart/form-data file uploads
 */
import api from './api';

/**
 * Upload files to project
 * Uses FormData for multipart upload with drag & drop support
 * @param {number} projectId - Project ID
 * @param {FileList|Array} files - Files to upload
 * @returns {Promise<Object>} Upload result
 */
export const uploadFiles = async (projectId, files) => {
    const formData = new FormData();
    
    Array.from(files).forEach(file => {
        formData.append('files', file);
    });

    const response = await api.post(`/projects/${projectId}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    
    return response.data;
};

/**
 * Delete document from project
 * @param {number} projectId - Project ID
 * @param {number} documentId - Document ID to delete
 */
export const deleteDocument = async (projectId, documentId) => {
    await api.delete(`/projects/${projectId}/documents/${documentId}`);
};

/**
 * Get all documents for project
 * @param {number} projectId - Project ID
 * @returns {Promise<Array>} List of documents
 */
export const getProjectDocuments = async (projectId) => {
    const response = await api.get(`/projects/${projectId}/documents`);
    return response.data;
};

/**
 * Download document
 * @param {number} projectId - Project ID
 * @param {number} documentId - Document ID
 * @returns {Promise<Blob>} File blob
 */
export const downloadDocument = async (projectId, documentId) => {
    const response = await api.get(`/projects/${projectId}/documents/${documentId}/download`, {
        responseType: 'blob'
    });
    return response.data;
};

/**
 * File service object
 */
export const fileService = {
    uploadFiles,
    deleteDocument,
    getProjectDocuments,
    downloadDocument
};

export default fileService;