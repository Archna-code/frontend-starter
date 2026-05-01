import { User } from '../types';
import { apiClient } from './client';

export interface LoginCredentials {
  email: string;
  password?: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/api/auth/login', credentials);
  return data;
};

export const register = async (credentials: LoginCredentials): Promise<AuthResponse> => {
  await apiClient.post('/api/auth/signup', {
    email: credentials.email,
    password: credentials.password,
    role: credentials.role || 'Viewer'
  });
  
  return login({ email: credentials.email, password: credentials.password });
};

export const verifyToken = async (token: string): Promise<User> => {
  // The token argument is passed here, but the apiClient interceptor 
  // will automatically attach the token from localStorage.
  // We can pass it explicitly just to be safe.
  const { data } = await apiClient.get<User>('/api/auth/me', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return data;
};

export const refreshToken = async (token: string): Promise<AuthResponse> => {
  // Assuming the backend expects the old token in the payload or header.
  // The Postman schema had it in the payload.
  const { data } = await apiClient.post<AuthResponse>('/api/auth/refresh', { token });
  return data;
};
