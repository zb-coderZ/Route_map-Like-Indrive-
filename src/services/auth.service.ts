import { apiClient } from '@/lib/api-client';
import { LoginCredentials, RegisterData, AuthResponse } from '@/types';

/**
 * Authentication service
 */
export const authService = {
  /**
   * Login user
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse | null> {
    const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    
    if (response.success && response.data) {
      // Store token in localStorage or httpOnly cookie
      localStorage.setItem('auth_token', response.data.token);
      return response.data;
    }
    
    return null;
  },

  /**
   * Register new user
   */
  async register(data: RegisterData): Promise<AuthResponse | null> {
    const response = await apiClient.post<AuthResponse>('/auth/register', data);
    
    if (response.success && response.data) {
      localStorage.setItem('auth_token', response.data.token);
      return response.data;
    }
    
    return null;
  },

  /**
   * Logout user
   */
  logout(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
  },

  /**
   * Get current auth token
   */
  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
