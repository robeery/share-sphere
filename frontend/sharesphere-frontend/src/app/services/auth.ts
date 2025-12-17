import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private tokenStorage = inject(TokenStorageService);
  private apiUrl = 'http://localhost:8080/api/auth';

  // 1. REGISTER
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  // 2. LOGIN
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        if (response && response.token) {
          // Save token with 10 hours expiration (backend default)
          this.tokenStorage.saveToken(response.token, 36000);
          this.tokenStorage.saveUserInfo({
            email: response.email,
            firstName: response.firstName,
            lastName: response.lastName
          })

          // Optionally save user info if returned
          if (response.email || response.user) {
            this.tokenStorage.saveUserInfo({
              email: response.email || response.user?.email,
              firstName: response.firstName || response.user?.firstName,
              lastName: response.lastName || response.user?.lastName
            });
          }

          console.log('Login successful, token saved');
        }
      })
    );
  }

  // 3. LOGOUT
  logout() {
    this.tokenStorage.clearAll();
    this.router.navigate(['/login']);
    console.log('Logged out, all auth data cleared');
  }

  // 4. HELPER: Check if user is logged in
  isLoggedIn(): boolean {
    return this.tokenStorage.hasValidToken();
  }

  // 5. HELPER: Get stored token
  getToken(): string | null {
    return this.tokenStorage.getToken();
  }

  // 6. HELPER: Get user information
  getUserInfo(): any {
    return this.tokenStorage.getUserInfo();
  }

  // 7. HELPER: Get token metadata
  getTokenMetadata(): any {
    return this.tokenStorage.getTokenMetadata();
  }

  // 8. HELPER: Check if token will expire soon
  isTokenExpiringSoon(minutes: number = 5): boolean {
    return this.tokenStorage.willExpireSoon(minutes);
  }

  // 9. HELPER: Get time until token expires (in seconds)
  getTimeUntilTokenExpiry(): number {
    return this.tokenStorage.getTimeUntilExpiry();
  }

  // 10. Debug: Get storage info
  getStorageDebugInfo(): any {
    return this.tokenStorage.getStorageDebugInfo();
  }
}