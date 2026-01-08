import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpRequest, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Sphere {
  id: number;
  name: string;
  description: string;
  createdAt: string;
  role: string;
}

export interface SphereDetail extends Sphere {
  memberCount: number;
  documentCount: number;
  owner: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
  };
  members: Array<{
    id: number;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    joinedAt: string;
  }>;
  recentDocuments: Array<{
    id: number;
    name: string;
    type: string;
    size: number;
    uploadedBy: string;
    uploadedAt: string;
    lastModifiedAt?: string;
  }>;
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

  getSphereDetail(sphereId: number): Observable<SphereDetail> {
    return this.http.get<SphereDetail>(`${this.apiUrl}/${sphereId}`);
  }

  updateSphere(sphereId: number, name: string, description: string): Observable<Sphere> {
    const payload = { name, description };
    return this.http.put<Sphere>(`${this.apiUrl}/${sphereId}`, payload);
  }

  deleteSphere(sphereId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sphereId}`);
  }

  removeMember(sphereId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sphereId}/members/${userId}`);
  }

  updateMemberRole(sphereId: number, memberId: number, newRole: string): Observable<void> {
    const payload = { role: newRole };
    return this.http.put<void>(`${this.apiUrl}/${sphereId}/members/${memberId}/role`, payload);
  }

  inviteUserByEmail(sphereId: number, email: string): Observable<void> {
    const payload = { email };
    return this.http.post<void>(`${this.apiUrl}/${sphereId}/invite`, payload);
  }

  uploadDocumentWithProgress(sphereId: number, file: File, folderId: number | null): Observable<HttpEvent<any>> {
    const formData = new FormData();
    formData.append('file', file);
    
    let url = `${this.apiUrl}/${sphereId}/documents`;
    if (folderId) {
      url += `?folderId=${folderId}`;
    }

    const req = new HttpRequest('POST', url, formData, {
      reportProgress: true,
      responseType: 'json'
    });

    return this.http.request(req);
  }
}

