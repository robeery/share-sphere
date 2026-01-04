import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { ErrorNotificationService } from '../services/error-notification.service';
import { AuthService } from '../services/auth';

/**
 * Error Handling Interceptor
 * Catches and handles HTTP errors globally
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const errorNotificationService = inject(ErrorNotificationService);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let errorMessage = 'An unexpected error occurred';

      if (error.error instanceof ErrorEvent) {
        // eroare network sau client
        errorMessage = `Network error: ${error.error.message}`;
        errorNotificationService.showError(errorMessage);
      } else {

        //backend ul a returnat cod de raspuns
        switch (error.status) {
          case 400:
            errorMessage = error.error?.message || 'Bad request. Please check your input.';
            break;
          case 401:
            errorMessage = 'Unauthorized. Please login again.';

            authService.logout();
            router.navigate(['/login']);
            break;
          case 403:
            errorMessage = error.error?.message || 'You don\'t have permission to perform this action. This action requires Owner or Admin role.';
            break;
          case 404:
            errorMessage = error.error?.message || 'Resource not found.';
            break;
          case 409:
            errorMessage = error.error?.message || 'Conflict. The resource already exists.';
            break;
          case 422:
            errorMessage = error.error?.message || 'Validation failed.';
            break;
          case 500:
            errorMessage = 'Internal server error. Please try again later.';
            break;
          case 503:
            errorMessage = 'Service unavailable. Please try again later.';
            break;
          default:
            errorMessage = error.error?.message || `Error ${error.status}: ${error.statusText}`;
        }

        // afiseaza codul eroare sau daca e 401 redirectioneaza
        if (error.status !== 401) {
          errorNotificationService.showError(errorMessage, error.status);
        }
      }

      // consola pt debug
      console.error('HTTP Error Details:', {
        url: req.url,
        method: req.method,
        status: error.status,
        message: errorMessage,
        error: error.error
      });

      // rethrow the error for component-level handling if needed
      return throwError(() => ({
        message: errorMessage,
        status: error.status,
        originalError: error
      }));
    })
  );
};
