const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Universal API client wrapping Fetch API
 */
export async function apiRequest(endpoint, { method = 'GET', body = null, token = null, isFormData = false } = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  // Token fallback if provided
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    const savedToken = localStorage.getItem('jobmatch_token');
    if (savedToken) {
      headers['Authorization'] = `Bearer ${savedToken}`;
    }
  }

  const options = {
    method,
    headers,
    credentials: 'include', // Ensures HTTP-only cookies are passed
  };

  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data.message || `Request failed with status ${response.status}`;
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    console.error(`[API Error ${method} ${endpoint}]:`, err.message);
    throw err;
  }
}

// API Service Functions
export const authAPI = {
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/auth/me'),
};

export const userAPI = {
  getProfile: () => apiRequest('/users/profile'),
  updateProfile: (profileData) => apiRequest('/users/profile', { method: 'PUT', body: profileData }),
};

export const resumeAPI = {
  upload: (formData) => apiRequest('/resume/upload', { method: 'POST', body: formData, isFormData: true }),
  get: () => apiRequest('/resume'),
  delete: () => apiRequest('/resume', { method: 'DELETE' }),
};

export const jobsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/jobs${query ? `?${query}` : ''}`);
  },
  getById: (id) => apiRequest(`/jobs/${id}`),
  getRecommendations: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/jobs/recommendations${query ? `?${query}` : ''}`);
  },
  saveJob: (id) => apiRequest(`/jobs/save/${id}`, { method: 'POST' }),
  unsaveJob: (id) => apiRequest(`/jobs/save/${id}`, { method: 'DELETE' }),
  getSaved: () => apiRequest('/jobs/saved'),
  syncRealTime: (data = {}) => apiRequest('/jobs/sync', { method: 'POST', body: data }),
};

export const applicationsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/applications${query ? `?${query}` : ''}`);
  },
  create: (data) => apiRequest('/applications', { method: 'POST', body: data }),
  update: (id, data) => apiRequest(`/applications/${id}`, { method: 'PUT', body: data }),
  delete: (id) => apiRequest(`/applications/${id}`, { method: 'DELETE' }),
  getStats: () => apiRequest('/applications/stats'),
};

export const careerAdvisorAPI = {
  generate: (data) => apiRequest('/career-advisor/generate', { method: 'POST', body: data }),
  getHistory: () => apiRequest('/career-advisor/history'),
};

export const adminAPI = {
  getDashboard: () => apiRequest('/admin/dashboard'),
  getUsers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users${query ? `?${query}` : ''}`);
  },
  updateUserStatus: (id, data) => apiRequest(`/admin/users/${id}/status`, { method: 'PUT', body: data }),
  getJobs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/jobs${query ? `?${query}` : ''}`);
  },
  createJob: (data) => apiRequest('/admin/jobs', { method: 'POST', body: data }),
  updateJob: (id, data) => apiRequest(`/admin/jobs/${id}`, { method: 'PUT', body: data }),
  deleteJob: (id) => apiRequest(`/admin/jobs/${id}`, { method: 'DELETE' }),
  getApplications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/applications${query ? `?${query}` : ''}`);
  },
  getAnalytics: () => apiRequest('/admin/analytics'),
  getCollectionLogs: () => apiRequest('/admin/collection-logs'),
  getDatabaseOverview: () => apiRequest('/admin/database'),
  getCollectionDocuments: (collectionName, params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/admin/database/${collectionName}${query ? `?${query}` : ''}`);
  },
};

