import { LoginRequest, RegisterRequest, AuthResponse, AuthError } from '../types/auth';

const API_BASE_URL = 'http://localhost:8081/api';

export async function registerUser(userData: RegisterRequest): Promise<AuthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/user`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new AuthError({
        message: errorData.message || 'Registration failed',
        status: response.status,
      });
    }

    const data: AuthResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    
    // Handle network errors or other unexpected errors
    throw new AuthError({
      message: 'Network error. Please check your connection and try again.',
      status: 0,
    });
  }
}

export async function loginUser(credentials: LoginRequest): Promise<AuthResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/user/login`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(credentials),
});

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new AuthError({
        message: errorData.message || 'Invalid credentials',
        status: response.status,
      });
    }

    const data: AuthResponse = await response.json();
    return data;
  } catch (error) {
    if (error instanceof AuthError) {
      throw error;
    }
    
    // Handle network errors or other unexpected errors
    throw new AuthError({
      message: 'Network error. Please check your connection and try again.',
      status: 0,
    });
  }
}