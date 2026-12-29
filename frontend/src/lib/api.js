const BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? options.headers
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code || null;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  getDashboardStats: () => request('/api/dashboard/stats'),
  getProjects: () => request('/api/projects'),
  createProject: (body) =>
    request('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  getProject: (id) => request(`/api/projects/${id}`),
  uploadScan: (projectId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(`/api/projects/${projectId}/scans`, {
      method: 'POST',
      body: formData,
    });
  },
  getScan: (id) => request(`/api/scans/${id}`),
  getScanFindings: (id, filters = {}) => {
    const params = new URLSearchParams();
    if (filters.severity) params.set('severity', filters.severity);
    if (filters.file) params.set('file', filters.file);
    if (filters.status) params.set('status', filters.status);
    const qs = params.toString();
    return request(`/api/scans/${id}/findings${qs ? `?${qs}` : ''}`);
  },
  updateFindingStatus: (id, status) =>
    request(`/api/findings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  getFindingAi: (id) => request(`/api/findings/${id}/ai`),
  explainFinding: (id) =>
    request(`/api/findings/${id}/ai/explain`, { method: 'POST' }),
  fixFinding: (id) =>
    request(`/api/findings/${id}/ai/fix`, { method: 'POST' }),
};
