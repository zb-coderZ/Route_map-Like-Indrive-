// Type definitions for User
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'manager';
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}


// Type definitions for Route
export interface Route {
  id: string;
  name: string;
  description: string;
  startPoint: string;
  endPoint: string;
  distance: number;
  estimatedTime: number;
  status: 'active' | 'inactive' | 'completed';
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Type definitions for Authentication
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Type definitions for API responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Type definitions for Settings
export interface FareSetting {
  baseFare: number;
  perKmRate: number;
  minimumFare: number;
}
