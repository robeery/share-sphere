import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Sphere {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class SphereService {
  
  private http = inject(HttpClient);
  
  private apiUrl = 'http://localhost:8080/api/spheres';

  getMySpheres(): Observable<Sphere[]> {
    return this.http.get<Sphere[]>(this.apiUrl);
  }

  createSphere(name: string, description: string): Observable<any> {
    const payload = { name, description };
    return this.http.post<any>(this.apiUrl, payload);
  }
}