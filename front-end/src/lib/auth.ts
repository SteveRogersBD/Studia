const STORAGE_KEY = 'studia_user_id';

/**
 * Save user ID to localStorage after successful authentication
 */
export function saveUserId(userId: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, userId.toString());
  } catch (error) {
    console.error('Failed to save user ID to localStorage:', error);
  }
}

/**
 * Retrieve user ID from localStorage
 */
export function getUserId(): number | null {
  try {
    const userId = localStorage.getItem(STORAGE_KEY);
    return userId ? parseInt(userId, 10) : null;
  } catch (error) {
    console.error('Failed to retrieve user ID from localStorage:', error);
    return null;
  }
}

/**
 * Clear user session from localStorage
 */
export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear session from localStorage:', error);
  }
}

/**
 * Check if user is currently authenticated
 */
export function isAuthenticated(): boolean {
  return getUserId() !== null;
}

/**
 * Redirect to dashboard after successful authentication
 */
export function redirectToDashboard(): void {
  window.location.href = '/dashboard';
}