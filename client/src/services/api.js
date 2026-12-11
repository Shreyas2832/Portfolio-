const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const { method = 'GET', body, isFormData = false } = options;

  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const error = new Error(data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    error.code = data?.code;
    error.issues = data?.issues;
    throw error;
  }

  return data;
}

export const api = {
  // Public
  getPublicPortfolio: () => request('/api/public/portfolio'),
  getPublicProject: (slug) => request(`/api/public/projects/${encodeURIComponent(slug)}`),
  getPublicBlogPost: (slug) => request(`/api/public/blog/${encodeURIComponent(slug)}`),
  submitContact: (payload) => request('/api/public/contact', { method: 'POST', body: payload }),

  // Auth
  login: (payload) => request('/api/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  getMe: () => request('/api/auth/me'),

  // Admin
  getAdminState: () => request('/api/admin/state'),
  getAdminPreview: () => request('/api/admin/preview'),
  saveProfile: (payload) => request('/api/admin/profile', { method: 'PUT', body: payload }),
  createProject: (payload) => request('/api/admin/projects', { method: 'POST', body: payload }),
  updateProject: (id, payload) =>
    request(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'PUT', body: payload }),
  deleteProject: (id) =>
    request(`/api/admin/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  reorderProjects: (orderedIds) =>
    request('/api/admin/projects/reorder', { method: 'PATCH', body: { orderedIds } }),
  saveContentSection: (section, items) =>
    request(`/api/admin/content/${encodeURIComponent(section)}`, {
      method: 'PUT',
      body: { items },
    }),
  publish: (payload = {}) => request('/api/admin/publish', { method: 'POST', body: payload }),
  unpublish: (payload = {}) => request('/api/admin/unpublish', { method: 'POST', body: payload }),
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/admin/upload/image', { method: 'POST', body: formData, isFormData: true });
  },
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/admin/upload/resume', { method: 'POST', body: formData, isFormData: true });
  },
  getMessages: () => request('/api/admin/messages'),
};
