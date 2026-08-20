/**
 * Admin API Client
 * Manages admin authentication and CRUD operations
 */

const ADMIN_API_BASE = window.NEXCORE_API_URL || 'http://localhost:5000/api';

// ── Admin Auth ────────────────────────────────────────────────────────────────
const AdminAuthAPI = {
  login: (email, password) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  
  me: () => apiFetch('/auth/me'),
  
  logout: () => {
    localStorage.removeItem('nexcore_token');
    localStorage.removeItem('nexcore_admin');
    window.location.hash = '#admin-login';
  },
  
  changePassword: (currentPassword, newPassword) =>
    apiFetch('/auth/password', { 
      method: 'PATCH', 
      body: JSON.stringify({ currentPassword, newPassword }) 
    }),
};

// ── Admin Contact Management ──────────────────────────────────────────────────
const AdminContactAPI = {
  list: () => apiFetch('/contact'),
  get: (id) => apiFetch(`/contact/${id}`),
  delete: (id) => apiFetch(`/contact/${id}`, { method: 'DELETE' }),
  update: (id, status, adminNotes) => apiFetch(`/contact/${id}`, { 
    method: 'PATCH', 
    body: JSON.stringify({ status, adminNotes }) 
  }),
};

// ── Admin Projects Management ─────────────────────────────────────────────────
const AdminProjectsAPI = {
  list: () => apiFetch('/projects'),
  create: (data) => apiFetch('/projects', { 
    method: 'POST', 
    body: JSON.stringify(data) 
  }),
  update: (id, data) => apiFetch(`/projects/${id}`, { 
    method: 'PATCH', 
    body: JSON.stringify(data) 
  }),
  delete: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
};

// ── Admin Newsletter Management ───────────────────────────────────────────────
const AdminNewsletterAPI = {
  list: () => apiFetch('/newsletter'),
  delete: (id) => apiFetch(`/newsletter/${id}`, { method: 'DELETE' }),
};

// ── Admin Dashboard Stats ─────────────────────────────────────────────────────
const AdminStatsAPI = {
  overview: async () => {
    try {
      const [contacts, projects, subscribers] = await Promise.all([
        AdminContactAPI.list(),
        AdminProjectsAPI.list(),
        AdminNewsletterAPI.list(),
      ]);
      return {
        success: true,
        data: {
          totalContacts: contacts.data?.length || 0,
          totalProjects: projects.data?.length || 0,
          totalSubscribers: subscribers.data?.length || 0,
          pendingContacts: contacts.data?.filter(c => c.status === 'pending').length || 0,
        }
      };
    } catch (err) {
      return { success: false, message: err.message };
    }
  }
};

// Store API in window
window.AdminAPI = { 
  AdminAuthAPI, 
  AdminContactAPI, 
  AdminProjectsAPI, 
  AdminNewsletterAPI,
  AdminStatsAPI 
};
