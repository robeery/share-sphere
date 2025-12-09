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

  // URL-ul backend-ului tău (Spring Boot rulează de obicei pe 8080)
  private apiUrl = 'http://localhost:8080/api/auth';

  // 1. REGISTER
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  // 2. LOGIN
  // Folosim .pipe(tap(...)) ca să salvăm token-ul automat dacă login-ul reușește
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        if (response && response.token) {
          // Save token with 10 hours expiration (backend default)
          this.tokenStorage.saveToken(response.token, 36000);

          // Optionally save user info if returned
          if (response.email || response.user) {
            this.tokenStorage.saveUserInfo({
              email: response.email || response.user?.email,
              firstName: response.firstName || response.user?.firstName,
              lastName: response.lastName || response.user?.lastName
            });
          }

          console.log('✅ Login successful, token saved');
        }
      })
    );
  }

  // 3. LOGOUT
  logout() {
    this.tokenStorage.clearAll();
    this.router.navigate(['/login']);
    console.log('✅ Logged out, all auth data cleared');
  }

  // 4. Helper: Verifică dacă userul e logat
  isLoggedIn(): boolean {
    return this.tokenStorage.hasValidToken();
  }

  // 5. Helper: Obține token-ul (pentru interceptor)
  getToken(): string | null {
    return this.tokenStorage.getToken();
  }

  // 6. Helper: Get user information
  getUserInfo(): any {
    return this.tokenStorage.getUserInfo();
  }

  // 7. Helper: Get token metadata
  getTokenMetadata(): any {
    return this.tokenStorage.getTokenMetadata();
  }

  // 8. Helper: Check if token will expire soon
  isTokenExpiringSoon(minutes: number = 5): boolean {
    return this.tokenStorage.willExpireSoon(minutes);
  }

  // 9. Helper: Get time until token expires (in seconds)
  getTimeUntilTokenExpiry(): number {
    return this.tokenStorage.getTimeUntilExpiry();
  }

  // 10. Debug: Get storage info
  getStorageDebugInfo(): any {
    return this.tokenStorage.getStorageDebugInfo();
  }
}