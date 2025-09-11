# Manual Authentication Testing Guide

This guide covers manual testing scenarios to verify that all authentication success and error handling requirements are met.

## Requirements Being Tested

- **3.4**: WHEN registration succeeds THEN redirect to `/dashboard`
- **3.5**: WHEN registration fails THEN display neon red toast with "Registration failed"
- **4.4**: WHEN login succeeds THEN redirect to `/dashboard`
- **4.5**: WHEN login fails THEN display neon red toast with "Invalid credentials"

## Test Scenarios

### 1. Registration Success Flow (Requirement 3.4)

**Steps:**
1. Navigate to `/auth`
2. Click "Sign Up" tab
3. Fill in valid registration details:
   - Full Name: "Test User"
   - Username: "testuser123"
   - Email: "test@example.com"
   - Password: "password123"
4. Click "Create Account"

**Expected Results:**
- ✅ Loading spinner appears during API call
- ✅ Green success toast appears: "Account created successfully! Redirecting to dashboard..."
- ✅ User ID is saved to localStorage as `studia_user_id`
- ✅ After 1 second, user is redirected to `/dashboard`

### 2. Registration Error Flow (Requirement 3.5)

**Steps:**
1. Navigate to `/auth`
2. Click "Sign Up" tab
3. Fill in registration details with existing email or invalid data
4. Click "Create Account"

**Expected Results:**
- ✅ Neon red error toast appears with "Registration failed"
- ✅ Toast has neon red gradient styling
- ✅ No redirect occurs
- ✅ Form remains accessible for retry

**Network Error Test:**
1. Disconnect internet or stop backend server
2. Attempt registration
3. Should see: "Network error. Please check your connection and try again."

### 3. Login Success Flow (Requirement 4.4)

**Steps:**
1. Navigate to `/auth`
2. Ensure "Sign In" tab is selected (default)
3. Fill in valid login credentials:
   - Email: "existing@example.com"
   - Password: "correctpassword"
4. Click "Sign In"

**Expected Results:**
- ✅ Loading spinner appears during API call
- ✅ Green success toast appears: "Successfully signed in! Redirecting to dashboard..."
- ✅ User ID is saved to localStorage as `studia_user_id`
- ✅ After 1 second, user is redirected to `/dashboard`

### 4. Login Error Flow (Requirement 4.5)

**Steps:**
1. Navigate to `/auth`
2. Fill in invalid login credentials:
   - Email: "test@example.com"
   - Password: "wrongpassword"
3. Click "Sign In"

**Expected Results:**
- ✅ Neon red error toast appears with "Invalid credentials"
- ✅ Toast has neon red gradient styling
- ✅ No redirect occurs
- ✅ Form remains accessible for retry

**Network Error Test:**
1. Disconnect internet or stop backend server
2. Attempt login
3. Should see: "Network error. Please check your connection and try again."

### 5. Form Validation Error Handling

**Steps:**
1. Try submitting forms with invalid data:
   - Empty fields
   - Invalid email format
   - Short passwords
   - Invalid usernames

**Expected Results:**
- ✅ Client-side validation errors appear in red
- ✅ Form submission is prevented
- ✅ No API calls are made for invalid data
- ✅ Error messages are clear and helpful

### 6. Toast Styling Verification

**Visual Checks:**
- ✅ Success toasts have green gradient with teal accent
- ✅ Error toasts have neon red gradient styling
- ✅ Toasts appear in top-right corner
- ✅ Toasts auto-dismiss after 4 seconds
- ✅ Toasts can be manually closed with X button
- ✅ Multiple toasts stack properly

### 7. Accessibility Testing

**Keyboard Navigation:**
- ✅ Tab through all form elements
- ✅ Enter key submits forms
- ✅ Escape key closes toasts
- ✅ Focus indicators are visible

**Screen Reader:**
- ✅ Form labels are properly associated
- ✅ Error messages are announced
- ✅ Toast notifications are announced
- ✅ Loading states are announced

## Backend API Requirements

For complete testing, ensure the backend API is running on `http://localhost:8081` with these endpoints:

- `POST /api/user` - Registration endpoint
- `POST /api/user/login` - Login endpoint

The API should return user objects with this structure:
```json
{
  "id": 1,
  "fullName": "Test User",
  "username": "testuser",
  "dp": null,
  "email": "test@example.com",
  "password": "hashedpassword",
  "createdAt": "2024-01-01T00:00:00Z",
  "notes": []
}
```

## Common Error Status Codes to Test

- **400**: Bad Request (validation errors)
- **401**: Unauthorized (invalid credentials)
- **409**: Conflict (email already exists)
- **500**: Internal Server Error
- **0**: Network Error (no connection)

## Test Completion Checklist

- [ ] Registration success redirects to dashboard
- [ ] Registration failure shows "Registration failed" toast
- [ ] Login success redirects to dashboard
- [ ] Login failure shows "Invalid credentials" toast
- [ ] Network errors show appropriate messages
- [ ] Toast styling uses neon red for errors
- [ ] All toasts auto-dismiss after 4 seconds
- [ ] localStorage saves user ID correctly
- [ ] Form validation prevents invalid submissions
- [ ] Loading states work correctly
- [ ] Accessibility features function properly