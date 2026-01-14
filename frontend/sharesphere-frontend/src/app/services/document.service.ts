import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';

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
  private apiConfig = inject(ApiConfigService);

  private get apiUrl(): string {
    return this.apiConfig.api('/api/spheres');
  }

  // Upload document to sphere
  uploadDocument(sphereId: number, file: File, folderId?: number | null): Observable<Document> {
    const formData = new FormData();
    formData.append('file', file);
    if (folderId !== null && folderId !== undefined) {
      formData.append('folderId', folderId.toString());
    }
    return this.http.post<Document>(`${this.apiUrl}/${sphereId}/documents`, formData);
  }

  // List all documents in a sphere (optionally filtered by folder)
  listDocuments(sphereId: number, folderId?: number | null): Observable<Document[]> {
    let params = new HttpParams();
    if (folderId !== null && folderId !== undefined) {
      params = params.set('folderId', folderId.toString());
    }
    return this.http.get<Document[]>(`${this.apiUrl}/${sphereId}/documents`, { params });
  }

  // Download document
  downloadDocument(sphereId: number, documentId: number): Observable<HttpResponse<Blob>> {
    return this.http.get(`${this.apiUrl}/${sphereId}/documents/${documentId}/download`, {
      responseType: 'blob',
      observe: 'response'
    });
  }

  // Delete document
  deleteDocument(sphereId: number, documentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sphereId}/documents/${documentId}`);
  }
}
