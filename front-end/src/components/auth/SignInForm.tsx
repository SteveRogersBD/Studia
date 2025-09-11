import React, { useState } from 'react';
import { LoginRequest } from '../../types/auth';

interface SignInFormProps {
  onSubmit: (data: LoginRequest) => Promise<void>;
  isLoading?: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
}

export const SignInForm: React.FC<SignInFormProps> = ({ onSubmit, isLoading = false }) => {
  const [formData, setFormData] = useState<LoginRequest>({
    email: '',
    password: '',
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
    return undefined;
  };

  const validateField = (name: keyof LoginRequest, value: string) => {
    let error: string | undefined;
    
    switch (name) {
      case 'email':
        error = validateEmail(value);
        break;
      case 'password':
        error = validatePassword(value);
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
      validateField(name as keyof LoginRequest, value);
    }
  };

  const handleInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));
    
    validateField(name as keyof LoginRequest, value);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    setTouched({
      email: true,
      password: true,
    });
    
    // Validate all fields
    const emailError = validateEmail(formData.email);
    const passwordError = validatePassword(formData.password);
    
    const newErrors: FormErrors = {
      email: emailError,
      password: passwordError,
    };
    
    setErrors(newErrors);
    
    // Check if there are any errors
    const hasErrors = Object.values(newErrors).some(error => error !== undefined);
    
    if (!hasErrors) {
      await onSubmit(formData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div>
        <label 
          htmlFor="signin-email" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Email Address
        </label>
        <input
          id="signin-email"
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
          aria-describedby={errors.email && touched.email ? 'signin-email-error' : undefined}
          aria-invalid={errors.email && touched.email ? 'true' : 'false'}
        />
        {errors.email && touched.email && (
          <p 
            id="signin-email-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.email}
          </p>
        )}
      </div>

      <div>
        <label 
          htmlFor="signin-password" 
          className="block text-sm font-medium text-text-primary mb-2"
        >
          Password
        </label>
        <input
          id="signin-password"
          name="password"
          type="password"
          autoComplete="current-password"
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
          placeholder="Enter your password"
          aria-describedby={errors.password && touched.password ? 'signin-password-error' : undefined}
          aria-invalid={errors.password && touched.password ? 'true' : 'false'}
        />
        {errors.password && touched.password && (
          <p 
            id="signin-password-error" 
            className="mt-2 text-sm text-red-400"
            role="alert"
          >
            {errors.password}
          </p>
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
        aria-describedby="signin-submit-status"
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
            Signing In...
          </span>
        ) : (
          'Sign In'
        )}
      </button>
      
      <div id="signin-submit-status" className="sr-only" aria-live="polite">
        {isLoading ? 'Signing in, please wait...' : 'Ready to sign in'}
      </div>
    </form>
  );
};