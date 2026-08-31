import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7000',
});

// Equivalent of Angular's HTTP Interceptor pattern — attaches the JWT to
// every outgoing request, in exactly one place, so individual feature
// code never has to think about auth headers.
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // SuperAdmin has no fixed company — it tells the backend which company
  // to act as via this header. Ignored server-side for every other role,
  // so it's harmless to omit the role check here, but we gate it anyway
  // to keep the header absent for normal users.
  const rawUser = localStorage.getItem('authUser');
  const selectedCompanyId = localStorage.getItem('selectedCompanyId');
  if (rawUser && selectedCompanyId && (JSON.parse(rawUser).role === 'SuperAdmin')) {
    config.headers['X-Company-Id'] = selectedCompanyId;
  }

  return config;
});

// Global 401 handling — same idea as the Angular errorInterceptor from
// the interview-prep guide: redirect to login centrally instead of every
// component catching 401s individually.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 from the login endpoint itself just means "wrong credentials" —
    // that's LoginPage's own error message to show, not an expired-session
    // redirect. Without this check, a failed login force-reloads the page
    // via window.location.href before React ever renders the error.
    const isLoginRequest = error.config?.url?.includes('/api/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('authUser');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);
