import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from './api-config.service';

export interface FolderDto {
  name: string;
  parentFolderId?: number | null;
}

export interface FolderResponse {
  id: number;
  name: string;
  parentId: number | null;
  sphereId: number;
  createdBy: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class FolderService {
  private http = inject(HttpClient);
  private apiConfig = inject(ApiConfigService);

  private get apiUrl(): string {
    return this.apiConfig.api('/api/spheres');
  }

  createFolder(sphereId: number, folderDto: FolderDto): Observable<FolderResponse> {
    return this.http.post<FolderResponse>(
      `${this.apiUrl}/${sphereId}/folders`,
      folderDto
    );
  }

  getFolders(sphereId: number, parentId?: number | null): Observable<FolderResponse[]> {
    let params = new HttpParams();
    if (parentId !== null && parentId !== undefined) {
      params = params.set('parentId', parentId.toString());
    }

    return this.http.get<FolderResponse[]>(
      `${this.apiUrl}/${sphereId}/folders`,
      { params }
    );
  }

  deleteFolder(sphereId: number, folderId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${sphereId}/folders/${folderId}`);
  }
}
