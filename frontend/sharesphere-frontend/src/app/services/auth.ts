import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { TokenStorageService } from './token-storage.service';
import { ApiConfigService } from './api-config.service';

// --- 1. NEW INTERFACES (Added here at the top) ---
export interface MfaSetupResponse {
  secret: string;
  qrCodeImage: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private tokenStorage = inject(TokenStorageService);
  private apiConfig = inject(ApiConfigService);

  private get apiUrl(): string {
    return this.apiConfig.api('/api/auth');
  }

  // 1. REGISTER
  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, userData);
  }

  // 2. LOGIN (Updated to save mfaEnabled)
  login(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials).pipe(
      tap((response: any) => {
        if (response && response.token) {
          // Save token
          this.tokenStorage.saveToken(response.token, 36000);

          // Save user info including MFA status
          // Backend must return mfaEnabled in the response
          this.tokenStorage.saveUserInfo({
            email: response.email || response.user?.email,
            firstName: response.firstName || response.user?.firstName,
            lastName: response.lastName || response.user?.lastName,
            mfaEnabled: response.mfaEnabled || false // <--- CHANGE HERE
          });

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

  // --- NEW METHODS FOR 2FA ---

  // A. Setup - Request the QR code
  enable2FA(): Observable<MfaSetupResponse> {
    return this.http.post<MfaSetupResponse>(`${this.apiUrl}/2fa/setup`, {});
  }

  // B. Verify - Send the 6-digit code
  verify2FA(code: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/2fa/verify`, { code });
  }

  // C. Update Local State - Update state in storage without re-login
  setMfaActive() {
    const currentUser = this.getUserInfo();
    if (currentUser) {
      const updatedUser = { ...currentUser, mfaEnabled: true };
      this.tokenStorage.saveUserInfo(updatedUser);
      console.log('Local user updated: MFA is now active.');
    }
  }

  // --- EXISTING HELPERS ---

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
