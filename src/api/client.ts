import axios from 'axios';

export const apiClient = axios.create({
  baseURL: 'https://backend-starter-nu.vercel.app',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
      // eslint-disable-next-line no-param-reassign
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // If it's a 401 and we haven't already retried
    if (error.response?.status === 401 && !originalRequest.isRetry) {
      originalRequest.isRetry = true;
      const token = localStorage.getItem('token');
      
      if (token) {
        try {
          // Use base axios to avoid circular interceptor loops
          const { data } = await axios.post(`${apiClient.defaults.baseURL}/api/auth/refresh`, { token });
          
          // Save new token
          localStorage.setItem('token', data.token);
          
          // Update headers on original request and retry
          originalRequest.headers.Authorization = `Bearer ${data.token}`;
          return await apiClient(originalRequest);
        } catch (refreshError) {
          // Refresh failed, log out
          localStorage.removeItem('token');
          window.location.href = '/login';
          throw refreshError;
        }
      }
    }
    
    throw error;
  }
);
