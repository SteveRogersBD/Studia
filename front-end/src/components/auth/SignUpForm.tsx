import React, { useState } from 'react';
import { RegisterRequest } from '../../types/auth';

interface SignUpFormProps {
  onSubmit: (data: RegisterRequest) => Promise<void>;
  isLoading?: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
  username?: string;
  fullName?: string;
}

export const SignUpForm: React.FC<SignUpFormProps> = ({ onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState<RegisterRequest>({
    email: '',
    password: '',
    username: '',
    fullName: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const validateEmail = (email: string): string | undefined => {
    if (!email) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) return 'Please enter a valid email address';
    return undefined;
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';
    if (password.length > 128) return 'Password must be less than 128 characters';
    
    // Check for at least one letter and one number for better security
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    
    if (!hasLetter || !hasNumber) {
      return 'Password must contain at least one letter and one number';
    }
    
    return undefined;
  };

  const validateUsername = (username: string): string | undefined => {
    if (!username) return 'Username is required';
    if (username.length < 3) return 'Username must be at least 3 characters';
    if (username.length > 20) return 'Username must be less than 20 characters';
    
    // Only allow alphanumeric characters and underscores
    const usernameRegex = /^[a-zA-Z0-9_]+$/;
    if (!usernameRegex.test(username)) {
      return 'Username can only contain letters, numbers, and underscores';
    }
    
    return undefined;
  };

  const validateFullName = (fullName: string): string | undefined => {
    if (!fullName) return 'Full name is required';
    if (fullName.trim().length < 2) return 'Full name must be at least 2 characters';
    if (fullName.length > 50) return 'Full name must be less than 50 characters';
    
    // Check for at least one letter
    const hasLetter = /[a-zA-Z]/.test(fullName);
    if (!hasLetter) return 'Full name must contain at least one letter';
    
    return undefined;
  };

  const validateField = (name: keyof RegisterRequest, value: string) => {
    let error: string | undefined;
    
    switch (name) {
      case 'email':
        error = validateEmail(value);
        break;
      case 'password':
        error = validatePassword(value);
        break;
      case 'username':
        error = validateUsername(value);
        break;
      case 'fullName':
        error = validateFullName(value);
        break;
    }
    
    setErrors(prev => ({
      ...prev,
      [name]: error,
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Real-time validation
    if (touched[name]) {
      validateField(name as keyof RegisterRequest, value);
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));
    
    validateField(name as keyof RegisterRequest, value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      email: true,
      password: true,
      username: true,
      fullName: true,
    });
    
    // Validate all fields
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    const usernameError = validateUsername(formData.username);
    const fullNameError = validateFullName(formData.fullName);
    
    const newErrors: FormErrors = {
      email: emailError,
      password: passwordError,
      username: usernameError,
      fullName: fullNameError,
    };
    
    setErrors(newErrors);
    
    // Check if there are any errors
    const hasErrors = Object.values(newErrors).some(error => error !== undefined);
    
    if (!hasErrors) {
      await onSubmit(formData);
    }
  };

  const getPasswordStrength = (password: string): { strength: string; color: string } => {
    if (password.length === 0) return { strength: '', color: '' };
    if (password.length < 6) return { strength: 'Weak', color: 'text-red-400' };
    
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const hasUpperLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
    
    let score = 0;
    if (hasLetter) score++;
    if (hasNumber) score++;
    if (hasSpecial) score++;
    if (hasUpperLower) score++;
    if (password.length >= 8) score++;
    
    if (score <= 2) return { strength: 'Weak', color: 'text-red-400' };
    if (score <= 3) return { strength: 'Fair', color: 'text-yellow-400' };
    if (score <= 4) return { strength: 'Good', color: 'text-neon-teal' };
    return { strength: 'Strong', color: 'text-green-400' };
  };

  const passwordStrength = getPasswordStrength(formData.password);

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <label 
          htmlFor="signup-fullName" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Full Name
        </label>
        <input
          id="signup-fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          value={formData.fullName}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 rounded-xl bg-card border text-text-primary placeholder-text-secondary
            transition-all duration-200 focus:outline-none focus-ring
            ${errors.fullName && touched.fullName 
              ? 'border-red-500 focus:border-red-500' 
              : 'border-border focus:border-neon-teal'
            }
            ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          placeholder="Enter your full name"
          aria-describedby={errors.fullName && touched.fullName ? 'signup-fullName-error' : undefined}
          aria-invalid={errors.fullName && touched.fullName ? 'true' : 'false'}
        />
        {errors.fullName && touched.fullName && (
          <p 
            id="signup-fullName-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.fullName}
          </p>
        )}
      </div>

      <div>
        <label 
          htmlFor="signup-username" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Username
        </label>
        <input
          id="signup-username"
          name="username"
          type="text"
          autoComplete="username"
          required
          value={formData.username}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 rounded-xl bg-card border text-text-primary placeholder-text-secondary
            transition-all duration-200 focus:outline-none focus-ring
            ${errors.username && touched.username 
              ? 'border-red-500 focus:border-red-500' 
              : 'border-border focus:border-neon-teal'
            }
            ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          placeholder="Choose a username"
          aria-describedby={errors.username && touched.username ? 'signup-username-error' : 'signup-username-help'}
          aria-invalid={errors.username && touched.username ? 'true' : 'false'}
        />
        {errors.username && touched.username ? (
          <p 
            id="signup-username-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.username}
          </p>
        ) : (
          <p 
            id="signup-username-help" 
            className="mt-2 text-sm text-text-secondary"
          >
            3-20 characters, letters, numbers, and underscores only
          </p>
        )}
      </div>

      <div>
        <label 
          htmlFor="signup-email" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Email Address
        </label>
        <input
          id="signup-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={formData.email}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 rounded-xl bg-card border text-text-primary placeholder-text-secondary
            transition-all duration-200 focus:outline-none focus-ring
            ${errors.email && touched.email 
              ? 'border-red-500 focus:border-red-500' 
              : 'border-border focus:border-neon-teal'
            }
            ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          placeholder="Enter your email"
          aria-describedby={errors.email && touched.email ? 'signup-email-error' : undefined}
          aria-invalid={errors.email && touched.email ? 'true' : 'false'}
        />
        {errors.email && touched.email && (
          <p 
            id="signup-email-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label 
          htmlFor="signup-password" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Password
        </label>
        <input
          id="signup-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          value={formData.password}
          onChange={handleInputChange}
          onBlur={handleInputBlur}
          disabled={isLoading}
          className={`
            w-full px-4 py-3 rounded-xl bg-card border text-text-primary placeholder-text-secondary
            transition-all duration-200 focus:outline-none focus-ring
            ${errors.password && touched.password 
              ? 'border-red-500 focus:border-red-500' 
              : 'border-border focus:border-neon-teal'
            }
            ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          placeholder="Create a password"
          aria-describedby={
            errors.password && touched.password 
              ? 'signup-password-error' 
              : 'signup-password-help'
          }
          aria-invalid={errors.password && touched.password ? 'true' : 'false'}
        />
        {errors.password && touched.password ? (
          <p 
            id="signup-password-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.password}
          </p>
        ) : (
          <div id="signup-password-help" className="mt-2 space-y-1">
            <p className="text-sm text-text-secondary">
              At least 6 characters with letters and numbers
            </p>
            {formData.password && passwordStrength.strength && (
              <p className={`text-sm ${passwordStrength.color}`}>
                Password strength: {passwordStrength.strength}
              </p>
            )}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`
          w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300
          gradient-teal glow-hover-teal focus-ring
          ${isLoading 
            ? 'opacity-50 cursor-not-allowed' 
            : 'hover:scale-[1.02] active:scale-[0.98]'
          }
        `}
        aria-describedby="signup-submit-status"
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg 
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Creating Account...
          </span>
        ) : (
          'Create Account'
        )}
      </button>
      
      <div id="signup-submit-status" className="sr-only" aria-live="polite">
        {isLoading ? 'Creating account, please wait...' : 'Ready to create account'}
      </div>
    </form>
  );
};