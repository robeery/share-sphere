import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // URL-ul backend-ului tău (Spring Boot rulează de obicei pe 8080)
  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient, private router: Router) { }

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
          this.setToken(response.token);
        }
      })
    );
  }

  // 3. LOGOUT
  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  // 4. Helper: Verifică dacă userul e logat
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  // 5. Helper: Obține token-ul (pentru interceptor)
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  private setToken(token: string) {
    localStorage.setItem('token', token);
  }
}