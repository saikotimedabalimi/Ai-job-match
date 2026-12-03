const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const TOKEN_KEY = 'jobmatch_token';
const REFRESH_TOKEN_KEY = 'jobmatch_refresh_token';

let refreshPromise = null;

export const getStoredAccessToken = () => localStorage.getItem(TOKEN_KEY);
export const getStoredRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const storeTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearStoredTokens = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

/**
 * Deduplicated silent token refresh using HTTP-only cookie or stored refresh token
 */
async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const savedRefresh = getStoredRefreshToken();
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: savedRefresh ? JSON.stringify({ refreshToken: savedRefresh }) : undefined,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) {
        clearStoredTokens();
        window.dispatchEvent(new Event('jobmatch:auth-expired'));
        throw new Error(data.message || 'Session expired. Please log in again.');
      }

      storeTokens(data.accessToken || data.token, data.refreshToken);
      return data.accessToken || data.token;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

const SKIP_REFRESH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/password'];

/**
 * Universal API client wrapping Fetch API with automatic JWT refresh rotation retry
 */
export async function apiRequest(
  endpoint,
  { method = 'GET', body = null, token = null, isFormData = false, _retry = false } = {}
) {
  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  const activeToken = token || getStoredAccessToken();
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const options = {
    method,
    headers,
    credentials: 'include', // Ensures HTTP-only access & refresh cookies are sent
  };

  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(url, options);

    // Silent access token renewal on 401 before failing to caller
    const shouldAttemptRefresh =
      response.status === 401 &&
      !_retry &&
      !SKIP_REFRESH_PATHS.some((p) => endpoint.startsWith(p)) &&
      (Boolean(getStoredRefreshToken()) || Boolean(getStoredAccessToken()));

    if (shouldAttemptRefresh) {
      try {
        const freshToken = await refreshAccessToken();
        return await apiRequest(endpoint, {
          method,
          body,
          token: freshToken,
          isFormData,
          _retry: true,
        });
      } catch (refreshErr) {
        throw refreshErr;
      }
    }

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
  refresh: (refreshToken) =>
    apiRequest('/auth/refresh', {
      method: 'POST',
      body: refreshToken ? { refreshToken } : {},
    }),
  logout: (refreshToken) =>
    apiRequest('/auth/logout', {
      method: 'POST',
      body: refreshToken ? { refreshToken } : {},
    }),
  logoutAll: () => apiRequest('/auth/logout-all', { method: 'POST' }),
  changePassword: (data) => apiRequest('/auth/password', { method: 'PUT', body: data }),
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
