import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';


 // Token Storage Service
 //Manages secure storage and retrieval of JWT tokens with additional metadata
 
@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  private platformId = inject(PLATFORM_ID);
  private isBrowser: boolean;

  // Storage keys
  private readonly TOKEN_KEY = 'auth_token';
  private readonly TOKEN_EXPIRY_KEY = 'auth_token_expiry';
  private readonly USER_INFO_KEY = 'auth_user_info';
  private readonly REFRESH_TOKEN_KEY = 'auth_refresh_token';

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

 
   
 
   
  saveToken(token: string, expiresIn: number = 36000): void {
    if (!this.isBrowser) return;

    try {
      // Calculate expiration timestamp
      const expiryTimestamp = Date.now() + (expiresIn * 1000);

      // Store token and expiry
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem(this.TOKEN_EXPIRY_KEY, expiryTimestamp.toString());

      console.log('✅ Token saved successfully', {
        expiresAt: new Date(expiryTimestamp).toLocaleString(),
        expiresIn: `${expiresIn} seconds`
      });
    } catch (error) {
      console.error('❌ Error saving token:', error);
    }
  }

 
   // Get JWT token from localStorage
   
   
  getToken(): string | null {
    if (!this.isBrowser) return null;

    try {
      const token = localStorage.getItem(this.TOKEN_KEY);

      if (!token) {
        return null;
      }

      // Check if token is expired
      if (this.isTokenExpired()) {
        console.warn('Token is expired, clearing storage');
        this.clearToken();
        return null;
      }

      return token;
    } catch (error) {
      console.error(' Error getting token:', error);
      return null;
    }
  }

  
  hasValidToken(): boolean {
    return this.getToken() !== null;
  }

 
  isTokenExpired(): boolean {
    if (!this.isBrowser) return true;

    try {
      const expiryStr = localStorage.getItem(this.TOKEN_EXPIRY_KEY);

      if (!expiryStr) {
        return true; // No expiry means expired
      }

      const expiryTimestamp = parseInt(expiryStr, 10);
      return Date.now() >= expiryTimestamp;
    } catch (error) {
      console.error(' Error checking token expiration:', error);
      return true;
    }
  }

  
  getTokenExpiryTime(): Date | null {
    if (!this.isBrowser) return null;

    try {
      const expiryStr = localStorage.getItem(this.TOKEN_EXPIRY_KEY);

      if (!expiryStr) {
        return null;
      }

      const expiryTimestamp = parseInt(expiryStr, 10);

      if (Date.now() >= expiryTimestamp) {
        return null; // Expired
      }

      return new Date(expiryTimestamp);
    } catch (error) {
      console.error('❌ Error getting token expiry time:', error);
      return null;
    }
  }

  
  getTimeUntilExpiry(): number {
    const expiryDate = this.getTokenExpiryTime();

    if (!expiryDate) {
      return 0;
    }

    const timeRemaining = Math.floor((expiryDate.getTime() - Date.now()) / 1000);
    return Math.max(0, timeRemaining);
  }

 
  clearToken(): void {
    if (!this.isBrowser) return;

    try {
      localStorage.removeItem(this.TOKEN_KEY);
      localStorage.removeItem(this.TOKEN_EXPIRY_KEY);
      localStorage.removeItem(this.USER_INFO_KEY);
      localStorage.removeItem(this.REFRESH_TOKEN_KEY);

      console.log('✅ Token cleared from storage');
    } catch (error) {
      console.error('❌ Error clearing token:', error);
    }
  }


  saveUserInfo(userInfo: any): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(this.USER_INFO_KEY, JSON.stringify(userInfo));
    } catch (error) {
      console.error('❌ Error saving user info:', error);
    }
  }

  
  getUserInfo(): any | null {
    if (!this.isBrowser) return null;

    try {
      const userInfoStr = localStorage.getItem(this.USER_INFO_KEY);
      return userInfoStr ? JSON.parse(userInfoStr) : null;
    } catch (error) {
      console.error('❌ Error getting user info:', error);
      return null;
    }
  }

  
  saveRefreshToken(refreshToken: string): void {
    if (!this.isBrowser) return;

    try {
      localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
    } catch (error) {
      console.error('❌ Error saving refresh token:', error);
    }
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    if (!this.isBrowser) return null;

    try {
      return localStorage.getItem(this.REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('❌ Error getting refresh token:', error);
      return null;
    }
  }

 
  decodeToken(token?: string): any | null {
    const tokenToUse = token || this.getToken();

    if (!tokenToUse) {
      return null;
    }

    try {
      const parts = tokenToUse.split('.');

      if (parts.length !== 3) {
        console.error('❌ Invalid JWT format');
        return null;
      }

      
      const payload = parts[1];
      const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));

      return JSON.parse(decoded);
    } catch (error) {
      console.error('❌ Error decoding token:', error);
      return null;
    }
  }

  
  getTokenMetadata(): any {
    const payload = this.decodeToken();

    if (!payload) {
      return null;
    }

    return {
      subject: payload.sub, // Usually username/email
      issuedAt: payload.iat ? new Date(payload.iat * 1000) : null,
      expiresAt: payload.exp ? new Date(payload.exp * 1000) : null,
      issuer: payload.iss,
      audience: payload.aud,
      roles: payload.roles || [],
      ...payload
    };
  }

  
  willExpireSoon(minutes: number = 5): boolean {
    const timeRemaining = this.getTimeUntilExpiry();
    return timeRemaining > 0 && timeRemaining <= (minutes * 60);
  }

 
  getStorageDebugInfo(): any {
    if (!this.isBrowser) {
      return { error: 'Not running in browser' };
    }

    const token = this.getToken();
    const metadata = this.getTokenMetadata();
    const expiryTime = this.getTokenExpiryTime();

    return {
      hasToken: !!token,
      tokenLength: token?.length || 0,
      tokenPreview: token ? token.substring(0, 50) + '...' : null,
      isExpired: this.isTokenExpired(),
      expiresAt: expiryTime?.toLocaleString() || 'N/A',
      timeUntilExpiry: this.getTimeUntilExpiry(),
      willExpireSoon: this.willExpireSoon(),
      metadata: metadata,
      storageKeys: {
        token: !!localStorage.getItem(this.TOKEN_KEY),
        expiry: !!localStorage.getItem(this.TOKEN_EXPIRY_KEY),
        userInfo: !!localStorage.getItem(this.USER_INFO_KEY),
        refreshToken: !!localStorage.getItem(this.REFRESH_TOKEN_KEY)
      }
    };
  }


  clearAll(): void {
    if (!this.isBrowser) return;

    try {
      
      const keysToRemove = [
        this.TOKEN_KEY,
        this.TOKEN_EXPIRY_KEY,
        this.USER_INFO_KEY,
        this.REFRESH_TOKEN_KEY
      ];

      keysToRemove.forEach(key => localStorage.removeItem(key));

      console.log('All auth data cleared from storage');
    } catch (error) {
      console.error('Error clearing all auth data:', error);
    }
  }
}
