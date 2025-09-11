import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';
import { LoginRequest, RegisterRequest, AuthError } from '../types/auth';
import { registerUser, loginUser } from '../lib/api';
import { saveUserId } from '../lib/auth';
import { useToast } from '../components/ToastContainer';
import logoImage from '../public/logo.png';

const AuthPage: React.FC = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const handleSignInSubmit = async (data: LoginRequest) => {
    setIsLoading(true);
    try {
      const response = await loginUser(data);
      
      // Save user ID to localStorage
      saveUserId(response.id);
      
      // Show success message
      showSuccess('Successfully signed in! Redirecting to dashboard...');
      
      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
      
    } catch (error) {
      console.error('Sign in error:', error);
      
      if (error instanceof AuthError) {
        // Handle specific auth errors
        if (error.status === 401 || error.status === 400) {
          showError('Invalid credentials');
        } else if (error.status === 0) {
          showError('Network error. Please check your connection and try again.');
        } else {
          showError(error.message || 'Sign in failed. Please try again.');
        }
      } else {
        // Handle unexpected errors
        showError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUpSubmit = async (data: RegisterRequest) => {
    setIsLoading(true);
    try {
      const response = await registerUser(data);
      
      // Save user ID to localStorage
      saveUserId(response.id);
      
      // Show success message
      showSuccess('Account created successfully! Redirecting to dashboard...');
      
      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
      
    } catch (error) {
      console.error('Sign up error:', error);
      
      if (error instanceof AuthError) {
        // Handle specific auth errors
        if (error.status === 0) {
          showError('Network error. Please check your connection and try again.');
        } else {
          // As per requirement 3.5: always show "Registration failed" for any registration error
          showError('Registration failed');
        }
      } else {
        // Handle unexpected errors
        showError('Registration failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
  };

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Background with radial gradient and noise overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-background to-[#0E0E0E] opacity-90" />
      <div 
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />
      
      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        {/* Logo */}
        <div className="mb-8">
          <img 
            src={logoImage} 
            alt="Studia Logo" 
            className="h-16 w-auto mx-auto"
          />
        </div>

        {/* Authentication Card */}
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-2xl p-8 shadow-2xl">
            {/* Mode Toggle */}
            <div className="flex mb-8">
              <div className="flex bg-card-elevated rounded-xl p-1 w-full">
                <button
                  onClick={() => setIsSignUp(false)}
                  disabled={isLoading}
                  className={`
                    flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200
                    focus:outline-none focus-ring
                    ${!isSignUp
                      ? 'bg-gradient-to-r from-neon-teal to-neon-aqua text-white shadow-lg'
                      : 'text-text-secondary hover:text-text-primary'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  aria-pressed={!isSignUp}
                  aria-label="Switch to Sign In mode"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setIsSignUp(true)}
                  disabled={isLoading}
                  className={`
                    flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200
                    focus:outline-none focus-ring
                    ${isSignUp
                      ? 'bg-gradient-to-r from-neon-teal to-neon-aqua text-white shadow-lg'
                      : 'text-text-secondary hover:text-text-primary'
                    }
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  aria-pressed={isSignUp}
                  aria-label="Switch to Sign Up mode"
                >
                  Sign Up
                </button>
              </div>
            </div>

            {/* Form Header */}
            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold text-text-primary mb-2">
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </h1>
              <p className="text-text-secondary">
                {isSignUp 
                  ? 'Join Studia and start studying smarter' 
                  : 'Sign in to continue your learning journey'
                }
              </p>
            </div>

            {/* Forms */}
            <div className="space-y-6">
              {isSignUp ? (
                <SignUpForm 
                  onSubmit={handleSignUpSubmit} 
                  isLoading={isLoading}
                />
              ) : (
                <SignInForm 
                  onSubmit={handleSignInSubmit} 
                  isLoading={isLoading}
                />
              )}
            </div>

            {/* Footer */}
            <div className="mt-6 text-center">
              <p className="text-sm text-text-secondary">
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
                <button
                  onClick={toggleMode}
                  disabled={isLoading}
                  className={`
                    text-neon-teal hover:text-neon-aqua font-medium transition-colors duration-200
                    focus:outline-none focus-ring rounded
                    ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                  aria-label={isSignUp ? 'Switch to Sign In' : 'Switch to Sign Up'}
                >
                  {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
              </p>
            </div>
          </div>
        </div>

        {/* Additional spacing for mobile */}
        <div className="h-8" />
      </div>
    </div>
  );
};

export default AuthPage;