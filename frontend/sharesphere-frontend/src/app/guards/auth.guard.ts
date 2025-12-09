import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth';

/**
 * Auth Guard
 * Protects routes from unauthorized access
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if user is logged in and has valid token
  if (authService.isLoggedIn()) {
    // Check if token will expire soon (within 1 minute)
    if (authService.isTokenExpiringSoon(1)) {
      console.warn('⚠️ Token expiring soon, consider refreshing');
    }

    return true;
  }

  // User is not logged in, redirect to login page
  console.warn(' Access denied. Redirecting to login...');

  // Store the attempted URL for redirecting after login
  router.navigate(['/login'], {
    queryParams: { returnUrl: state.url }
  });

  return false;
};
