const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('tailorfit_token');
}

async function request(path, { method = 'GET', body, isFormData = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!isFormData) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),

  saveResumeText: (text, fileName) =>
    request('/resume/text', { method: 'POST', body: { text, fileName } }),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return request('/resume/upload', { method: 'POST', body: formData, isFormData: true });
  },
  tailorResume: (resumeId, jobDescription) =>
    request('/resume/tailor', { method: 'POST', body: { resumeId, jobDescription } }),
  generateCoverLetter: (resumeId, jobDescription, tone) =>
    request('/resume/cover-letter', { method: 'POST', body: { resumeId, jobDescription, tone } }),
  chat: (messages, resumeId) =>
    request('/resume/chat', { method: 'POST', body: { messages, resumeId } }),
  history: () => request('/resume/history'),
  listResumes: () => request('/resume/list'),

  smartJobSearch: (resumeId, location) =>
    request('/jobs/smart-search', { method: 'POST', body: { resumeId, location } }),
  manualJobSearch: (query, location) =>
    request('/jobs/search', { method: 'POST', body: { query, location } }),

  plans: () => request('/payment/plans'),
  createOrder: (planId) => request('/payment/create-order', { method: 'POST', body: { planId } }),
  verifyPayment: (payload) => request('/payment/verify', { method: 'POST', body: payload })
};

export function setToken(token) {
  localStorage.setItem('tailorfit_token', token);
}

export function clearToken() {
  localStorage.removeItem('tailorfit_token');
}

export { getToken };
