import React from 'react';
import axios from 'axios';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import './index.css';
import './i18n';
import { refreshFxRates } from './utils/format';
import { normalizeApiPayload } from './utils/eventAdapter';

const apiBase = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
if (apiBase) {
  axios.defaults.baseURL = apiBase;
}
// Network robustness defaults
axios.defaults.timeout = 10000;
axios.defaults.withCredentials = true;

// CSRF token management for mutating requests
let csrfToken: string | null = null;
let csrfFetching: Promise<string> | null = null;

const fetchCsrfToken = async (): Promise<string> => {
  if (csrfToken) return csrfToken;
  if (csrfFetching) return csrfFetching;
  csrfFetching = axios.get('/api/auth/csrf-token').then(res => {
    csrfToken = res.data.csrfToken;
    csrfFetching = null;
    setTimeout(() => { csrfToken = null; }, 50 * 60 * 1000);
    return csrfToken!;
  }).catch(err => {
    csrfFetching = null;
    throw err;
  });
  return csrfFetching;
};

axios.interceptors.request.use(async config => {
  const method = config.method?.toLowerCase();
  const requestPath = new URL(config.url || '', config.baseURL || window.location.origin).pathname.replace(/\/+$/, '');
  const requiresCsrf = requestPath === '/api/payments/initiate'
    || /^\/api\/payments\/refund\/[^/]+$/.test(requestPath);

  if (method && !['get', 'head', 'options'].includes(method) && requiresCsrf && !config.headers['X-CSRF-Token']) {
    try {
      const token = await fetchCsrfToken();
      config.headers['X-CSRF-Token'] = token;
    } catch {
      // CSRF token fetch failed — request will likely 401
    }
  }
  return config;
});

axios.interceptors.response.use(response => {
  response.data = normalizeApiPayload(response.data);
  return response;
}, async error => {
  if (error.response?.status === 403 && error.response?.data?.message?.includes('CSRF')) {
    csrfToken = null;
    const config = error.config;
    if (config && !config._retry) {
      config._retry = true;
      try {
        const token = await fetchCsrfToken();
        config.headers['X-CSRF-Token'] = token;
        return axios(config);
      } catch { /* give up */ }
    }
  }
  return Promise.reject(error);
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
            }}
          />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);

// Refresh FX rates on startup (non-blocking)
refreshFxRates();
