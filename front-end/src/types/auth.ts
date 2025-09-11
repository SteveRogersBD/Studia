export interface User {
  id: number;
  fullName: string;
  username: string;
  dp: string | null;
  email: string;
  password: string;
  createdAt: string;
  notes: any[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  username: string;
  fullName: string;
}

export interface AuthResponse {
  id: number;
  fullName: string;
  username: string;
  dp: string | null;
  email: string;
  password: string;
  createdAt: string;
  notes: any[];
}

export class AuthError extends Error {
  status: number;

  constructor({ message, status }: { message: string; status: number }) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}