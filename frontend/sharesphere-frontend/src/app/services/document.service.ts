import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Document {
  id: number;
  name: string;
  type: string;
  size: number;
  uploadedBy: string;
  uploadedAt: string;
  lastModifiedAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/spheres';

  // Upload document to sphere
  uploadDocument(sphereId: number, file: File): Observable<Document> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<Document>(`${this.apiUrl}/${sphereId}/documents`, formData);
  }

  // List all documents in a sphere
  listDocuments(sphereId: number): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.apiUrl}/${sphereId}/documents`);
  }

  // Download document
  downloadDocument(sphereId: number, documentId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${sphereId}/documents/${documentId}/download`, {
      responseType: 'blob'
    });
  }

  // Delete document
  deleteDocument(sphereId: number, documentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sphereId}/documents/${documentId}`);
  }
}

