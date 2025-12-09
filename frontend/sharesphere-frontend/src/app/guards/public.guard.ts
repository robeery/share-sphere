import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth';

/**
 * Public Guard
 * Prevents authenticated users from accessing public routes (login, register)
 * Redirects authenticated users to dashboard
 */
export const publicGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // If user is already logged in, redirect to dashboard
  if (authService.isLoggedIn()) {
    console.log('User already authenticated. Redirecting to dashboard...');
    router.navigate(['/dashboard']);
    return false;
  }

  // User is not logged in, allow access to public route
  return true;
};
