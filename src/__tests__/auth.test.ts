import { describe, it, expect, vi, beforeEach, Mock } from 'vitest';
import { login, register, verifyToken, refreshToken } from '../api/auth';
import { apiClient } from '../api/client';

// Mock the apiClient
vi.mock('../api/client', () => ({
  apiClient: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('Auth API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it('should allow login with valid credentials', async () => {
    const mockToken = 'mock-jwt-token';
    const mockUser = { id: '1', email: 'admin@example.com', name: 'Admin', role: 'Admin' };
    
    (apiClient.post as Mock).mockResolvedValueOnce({ data: { token: mockToken, user: mockUser } });

    const response = await login({ email: 'admin@example.com', password: 'password123' });
    
    expect(apiClient.post).toHaveBeenCalledWith('/api/auth/login', { email: 'admin@example.com', password: 'password123' });
    expect(response.user).toEqual(mockUser);
    expect(response.token).toBe(mockToken);
  });

  it('should reject login on invalid credentials', async () => {
    (apiClient.post as Mock).mockRejectedValueOnce(new Error('Invalid credentials'));

    await expect(login({ email: 'invalid@example.com', password: 'password123' }))
      .rejects.toThrow('Invalid credentials');
  });

  it('should register a new user and auto-login', async () => {
    const mockToken = 'mock-jwt-token-new';
    const mockUser = { id: '2', email: 'newuser@example.com', name: 'newuser', role: 'Viewer' };

    // Register post
    (apiClient.post as Mock).mockResolvedValueOnce({ data: {} });
    // Login post (from auto-login)
    (apiClient.post as Mock).mockResolvedValueOnce({ data: { token: mockToken, user: mockUser } });

    const response = await register({ email: 'newuser@example.com', password: 'password123' });

    expect(apiClient.post).toHaveBeenNthCalledWith(1, '/api/auth/signup', { email: 'newuser@example.com', password: 'password123', role: 'Viewer' });
    expect(apiClient.post).toHaveBeenNthCalledWith(2, '/api/auth/login', { email: 'newuser@example.com', password: 'password123' });
    
    expect(response.user.email).toBe('newuser@example.com');
    expect(response.user.role).toBe('Viewer');
    expect(response.token).toBe(mockToken);
  });

  it('should verify token successfully', async () => {
    const mockUser = { id: '1', email: 'admin@example.com', name: 'Admin', role: 'Admin' };
    (apiClient.get as Mock).mockResolvedValueOnce({ data: mockUser });

    const user = await verifyToken('mock-token');
    
    expect(apiClient.get).toHaveBeenCalledWith('/api/auth/me', { headers: { Authorization: 'Bearer mock-token' } });
    expect(user).toEqual(mockUser);
  });

  it('should refresh token successfully', async () => {
    const mockToken = 'new-jwt-token';
    const mockUser = { id: '1', email: 'admin@example.com', name: 'Admin', role: 'Admin' };
    (apiClient.post as Mock).mockResolvedValueOnce({ data: { token: mockToken, user: mockUser } });

    const response = await refreshToken('old-token');
    
    expect(apiClient.post).toHaveBeenCalledWith('/api/auth/refresh', { token: 'old-token' });
    expect(response.token).toBe(mockToken);
    expect(response.user).toEqual(mockUser);
  });
});
