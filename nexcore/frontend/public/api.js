/**
 * Nexcore API Client
 * Connects the frontend to the Node.js/MongoDB backend
 */

const API_BASE = window.NEXCORE_API_URL || 'http://localhost:5000/api';

// ── Generic fetch wrapper ─────────────────────────────────────────────────────
async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('nexcore_token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) throw Object.assign(new Error(data.message || 'API error'), { status: res.status, data });
  return data;
}

// ── Contact ───────────────────────────────────────────────────────────────────
const ContactAPI = {
  submit: (payload) => apiFetch('/contact', { method: 'POST', body: JSON.stringify(payload) }),
};

// ── Projects ──────────────────────────────────────────────────────────────────
const ProjectsAPI = {
  list: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch(`/projects${qs ? '?' + qs : ''}`);
  },
  get: (slug) => apiFetch(`/projects/${slug}`),
};

// ── Newsletter ────────────────────────────────────────────────────────────────
const NewsletterAPI = {
  subscribe: (email) => apiFetch('/newsletter/subscribe', { method: 'POST', body: JSON.stringify({ email }) }),
};

// ── Chatbot ───────────────────────────────────────────────────────────────────
const ChatbotAPI = {
  init: (sessionId) => apiFetch('/chatbot/init', { method: 'POST', body: JSON.stringify({ sessionId }) }),
  message: (sessionId, message) => apiFetch('/chatbot/message', { method: 'POST', body: JSON.stringify({ sessionId, message }) }),
  history: (sessionId) => apiFetch(`/chatbot/history/${sessionId}`),
};

// ── Auth (admin) ──────────────────────────────────────────────────────────────
const AuthAPI = {
  login: (email, password) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => apiFetch('/auth/me'),
  logout: () => { localStorage.removeItem('nexcore_token'); localStorage.removeItem('nexcore_admin'); },
};

window.NexcoreAPI = { ContactAPI, ProjectsAPI, NewsletterAPI, ChatbotAPI, AuthAPI };
