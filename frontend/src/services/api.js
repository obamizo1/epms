import axios from 'axios';

/**
 * Auto-detect the backend base URL.
 *
 * – In Vite dev (port 5173): always use http://localhost/EPMS/backend-project
 * – In Apache production: derive from window.location (the index.html folder)
 *   e.g. http://localhost/ishimwe brian  project/index.html
 *   → backend at http://localhost/ishimwe brian  project/backend-project
 */
const getBaseURL = () => {
  const { protocol, hostname, port, pathname } = window.location;

  // Vite dev server (any port other than 80/443)
  if (port && port !== '80' && port !== '443') {
    return 'http://localhost/EPMS/backend-project';
  }

  // Apache production: strip the filename (index.html) and append backend-project
  const folder = pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
  return `${protocol}//${hostname}${folder}/backend-project`;
};

const BASE_URL = getBaseURL();

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,          // send session cookie
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Auth ──────────────────────────────────────────────────
export const authAPI = {
  login:        (data)    => api.post('/auth/login.php', data),
  logout:       ()        => api.post('/auth/logout.php'),
  checkSession: ()        => api.get('/auth/check_session.php'),
};

// ─── Employee ──────────────────────────────────────────────
export const employeeAPI = {
  create: (data)  => api.post('/employee/create.php', data),
  read:   ()      => api.get('/employee/read.php'),
};

// ─── Department ────────────────────────────────────────────
export const departmentAPI = {
  create: (data)  => api.post('/department/create.php', data),
  read:   ()      => api.get('/department/read.php'),
};

// ─── Salary ────────────────────────────────────────────────
export const salaryAPI = {
  create: (data)  => api.post('/salary/create.php', data),
  read:   ()      => api.get('/salary/read.php'),
  update: (data)  => api.put('/salary/update.php', data),
  delete: (data)  => api.delete('/salary/delete.php', { data }),
};

// ─── Reports ───────────────────────────────────────────────
export const reportsAPI = {
  payroll: (params) => api.get('/reports/payroll.php', { params }),
};

// ─── Dashboard ─────────────────────────────────────────────
export const dashboardAPI = {
  statistics: () => api.get('/dashboard/statistics.php'),
};

export default api;
