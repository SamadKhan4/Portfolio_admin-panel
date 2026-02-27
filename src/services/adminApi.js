import axios from 'axios';

// Create an axios instance with base configuration
const api = axios.create({
  baseURL: 'https://portfoliobackend-production-2fd1.up.railway.app/api',
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('Adding auth token to request:', config.method?.toUpperCase(), config.url);
    } else {
      console.warn('No auth token found for request:', config.method?.toUpperCase(), config.url);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.config.method?.toUpperCase(), response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error('API Error:', error.config?.method?.toUpperCase(), error.config?.url, error.response?.status);
    console.error('Error details:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('adminToken');
      localStorage.removeItem('admin');
      window.location.href = '/login';
    }
    // Log the error for debugging
    if (error.response?.status >= 500) {
      console.error('Server error occurred:', error.response?.data || error.message);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const adminLogin = async (credentials) => {
  try {
    const response = await api.post('/auth/login', credentials);
    // Ensure we return the proper login response
    return response.data;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

// Project APIs
export const getProjects = async () => {
  try {
    const response = await api.get('/projects');
    // Handle the new API response format: { success: true, data: [...] }
    if (response.data && response.data.success === true) {
      return response.data.data || [];
    }
    // Fallback for old format
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && Array.isArray(response.data.projects)) {
      return response.data.projects;
    } else if (response.data && response.data.data) {
      return response.data.data;
    } else if (response.data && typeof response.data === 'object') {
      if (response.data.projects) return response.data.projects;
      if (response.data.data) return response.data.data;
      const keys = Object.keys(response.data);
      if (keys.some(key => Array.isArray(response.data[key]))) {
        return response.data[keys.find(key => Array.isArray(response.data[key]))];
      }
    }
    return response.data || [];
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
};

export const createProject = async (formData) => {
  try {
    // Create a new axios instance for file upload with multipart/form-data
    const uploadApi = axios.create({
      baseURL: 'https://portfoliobackend-production-2fd1.up.railway.app/api',
      timeout: 30000, // 30 seconds timeout for file uploads
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    const response = await uploadApi.post('/projects', formData);
    // Handle the new API response format: { success: true, data: projectObject }
    if (response.data && response.data.success === true) {
      return response.data;
    }
    // Fallback for old format
    if (response.data && response.data.project) {
      return response.data;
    }
    return response.data;
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
};

export const updateProject = async (id, formData) => {
  try {
    // Create a new axios instance for file upload with multipart/form-data
    const uploadApi = axios.create({
      baseURL: 'https://portfoliobackend-production-2fd1.up.railway.app/api',
      timeout: 30000, // 30 seconds timeout for file uploads
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        'Content-Type': 'multipart/form-data',
      },
    });

    const response = await uploadApi.put(`/projects/${id}`, formData);
    // Handle the new API response format: { success: true, data: projectObject }
    if (response.data && response.data.success === true) {
      return response.data;
    }
    // Fallback for old format
    if (response.data && response.data.project) {
      return response.data;
    }
    return response.data;
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
};

export const deleteProject = async (id) => {
  try {
    console.log('Deleting project with ID:', id);
    const response = await api.delete(`/projects/${id}`);
    console.log('Delete response:', response.data);
    
    // Handle the new API response format: { success: true, message: "Project removed" }
    if (response.data && response.data.success === true) {
      console.log('Delete successful with new format');
      return response.data;
    }
    // Fallback for old format
    if (response.data && typeof response.data === 'object') {
      console.log('Delete successful with old format');
      return response.data;
    }
    console.log('Delete successful with default format');
    return { success: true, message: 'Project deleted successfully' };
  } catch (error) {
    console.error('Error deleting project:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

// Contact APIs
export const getContactMessages = async () => {
  try {
    const response = await api.get('/contact');
    // Handle the new API response format: { success: true, count: number, data: [...] }
    if (response.data && response.data.success === true) {
      return response.data.data || [];
    }
    // Fallback for old format
    if (Array.isArray(response.data)) {
      return response.data;
    } else if (response.data && response.data.data) {
      return response.data.data;
    } else if (response.data && typeof response.data === 'object') {
      if (response.data.messages) return response.data.messages;
      if (response.data.data) return response.data.data;
      const keys = Object.keys(response.data);
      if (keys.some(key => Array.isArray(response.data[key]))) {
        return response.data[keys.find(key => Array.isArray(response.data[key]))];
      }
    }
    return response.data || [];
  } catch (error) {
    console.error('Error fetching contact messages:', error);
    throw error;
  }
};

export default api;