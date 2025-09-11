/**
 * Authentication Success and Error Handling Tests
 * 
 * This file contains test scenarios to verify that all authentication
 * success and error handling requirements are met.
 * 
 * Requirements being tested:
 * - 3.4: WHEN registration succeeds THEN redirect to /dashboard
 * - 3.5: WHEN registration fails THEN display neon red toast with "Registration failed"
 * - 4.4: WHEN login succeeds THEN redirect to /dashboard
 * - 4.5: WHEN login fails THEN display neon red toast with "Invalid credentials"
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import AuthPage from '../pages/AuthPage';
import { ToastProvider } from '../components/ToastContainer';
import * as api from '../lib/api';
import * as auth from '../lib/auth';

// Mock the API functions
vi.mock('../lib/api');
vi.mock('../lib/auth');
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

const mockApi = vi.mocked(api);
const mockAuth = vi.mocked(auth);

const renderAuthPage = () => {
  return render(
    <BrowserRouter>
      <ToastProvider>
        <AuthPage />
      </ToastProvider>
    </BrowserRouter>
  );
};

describe('Authentication Success and Error Handling', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Sign Up Success Flow (Requirement 3.4)', () => {
    it('should redirect to dashboard on successful registration', async () => {
      const mockNavigate = vi.fn();
      vi.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
      
      mockApi.registerUser.mockResolvedValue({
        id: 1,
        fullName: 'Test User',
        username: 'testuser',
        dp: null,
        email: 'test@example.com',
        password: 'hashedpassword',
        createdAt: '2024-01-01T00:00:00Z',
        notes: [],
      });

      renderAuthPage();
      
      // Switch to sign up mode
      fireEvent.click(screen.getByText('Sign Up'));
      
      // Fill out the form
      fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'testuser' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));
      
      await waitFor(() => {
        expect(mockAuth.saveUserId).toHaveBeenCalledWith(1);
        expect(screen.getByText(/account created successfully/i)).toBeInTheDocument();
      });
      
      // Check that redirect happens after delay
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      }, { timeout: 2000 });
    });
  });

  describe('Sign Up Error Flow (Requirement 3.5)', () => {
    it('should display "Registration failed" toast on registration error', async () => {
      mockApi.registerUser.mockRejectedValue(new api.AuthError({
        message: 'Email already exists',
        status: 409,
      }));

      renderAuthPage();
      
      // Switch to sign up mode
      fireEvent.click(screen.getByText('Sign Up'));
      
      // Fill out the form
      fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'testuser' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));
      
      await waitFor(() => {
        expect(screen.getByText('Registration failed')).toBeInTheDocument();
      });
    });

    it('should display network error message for network failures', async () => {
      mockApi.registerUser.mockRejectedValue(new api.AuthError({
        message: 'Network error',
        status: 0,
      }));

      renderAuthPage();
      
      // Switch to sign up mode and submit form
      fireEvent.click(screen.getByText('Sign Up'));
      fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: 'Test User' } });
      fireEvent.change(screen.getByLabelText(/username/i), { target: { value: 'testuser' } });
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
      fireEvent.click(screen.getByRole('button', { name: /create account/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });
    });
  });

  describe('Sign In Success Flow (Requirement 4.4)', () => {
    it('should redirect to dashboard on successful login', async () => {
      const mockNavigate = vi.fn();
      vi.mocked(require('react-router-dom').useNavigate).mockReturnValue(mockNavigate);
      
      mockApi.loginUser.mockResolvedValue({
        id: 1,
        fullName: 'Test User',
        username: 'testuser',
        dp: null,
        email: 'test@example.com',
        password: 'hashedpassword',
        createdAt: '2024-01-01T00:00:00Z',
        notes: [],
      });

      renderAuthPage();
      
      // Fill out the sign in form (default mode)
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(mockAuth.saveUserId).toHaveBeenCalledWith(1);
        expect(screen.getByText(/successfully signed in/i)).toBeInTheDocument();
      });
      
      // Check that redirect happens after delay
      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
      }, { timeout: 2000 });
    });
  });

  describe('Sign In Error Flow (Requirement 4.5)', () => {
    it('should display "Invalid credentials" toast on login error', async () => {
      mockApi.loginUser.mockRejectedValue(new api.AuthError({
        message: 'Invalid credentials',
        status: 401,
      }));

      renderAuthPage();
      
      // Fill out the sign in form
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrongpassword' } });
      
      // Submit the form
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
      });
    });

    it('should display network error message for network failures', async () => {
      mockApi.loginUser.mockRejectedValue(new api.AuthError({
        message: 'Network error',
        status: 0,
      }));

      renderAuthPage();
      
      // Fill out and submit sign in form
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'password123' } });
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        expect(screen.getByText(/network error/i)).toBeInTheDocument();
      });
    });
  });

  describe('Toast Styling', () => {
    it('should display error toasts with neon red styling', async () => {
      mockApi.loginUser.mockRejectedValue(new api.AuthError({
        message: 'Invalid credentials',
        status: 401,
      }));

      renderAuthPage();
      
      fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'test@example.com' } });
      fireEvent.change(screen.getByLabelText(/password/i), { target: { value: 'wrongpassword' } });
      fireEvent.click(screen.getByRole('button', { name: /sign in/i }));
      
      await waitFor(() => {
        const toast = screen.getByRole('alert');
        expect(toast).toHaveClass('bg-gradient-to-r', 'from-neon-red/20', 'to-red-500/20');
      });
    });
  });
});