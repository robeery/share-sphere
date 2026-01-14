import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpRequest, HttpEvent } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiConfigService } from './api-config.service';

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

export interface SphereActivityItem {
  id?: number;
  sphereId?: number;

  // Normalized fields for UI
  actorEmail?: string;
  actorName?: string;
  action?: string;
  details?: string;
  targetType?: string;
  targetId?: number;
  targetName?: string;
  createdAt: string;
}

export interface SphereActivityPage {
  items: SphereActivityItem[];
  page: number;
  size: number;
  totalPages?: number;
  totalElements?: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class SphereService {
  private http = inject(HttpClient);
  private apiConfig = inject(ApiConfigService);

  private get apiUrl(): string {
    return this.apiConfig.api('/api/spheres');
  }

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

  getSphereActivity(sphereId: number, page: number, size: number): Observable<SphereActivityPage> {
    return this.http
      .get<any>(`${this.apiUrl}/${sphereId}/activity?page=${page}&size=${size}`)
      .pipe(
        map((raw) => {
          // Backend DTO: { activities, currentPage, totalPages, totalElements, hasNext, hasPrevious }
          const maybeActivities = raw?.activities ?? raw?.items ?? raw?.content ?? raw;
          const activities = Array.isArray(maybeActivities) ? maybeActivities : [];

          const items: SphereActivityItem[] = activities.map((a: any) => ({
            id: a?.id,
            action: a?.activityType ?? a?.action,
            details: a?.description ?? a?.details,
            targetType: a?.entityType ?? a?.targetType,
            targetId: a?.entityId ?? a?.targetId,
            targetName: a?.entityName ?? a?.targetName,
            actorEmail: a?.user?.email ?? a?.actorEmail,
            actorName: a?.user ? `${a.user.firstName ?? ''} ${a.user.lastName ?? ''}`.trim() : undefined,
            createdAt: a?.createdAt
          }));

          return {
            items,
            page: raw?.currentPage ?? raw?.number ?? raw?.page ?? page,
            size: raw?.size ?? size,
            totalPages: raw?.totalPages,
            totalElements: raw?.totalElements,
            hasNext: raw?.hasNext,
            hasPrevious: raw?.hasPrevious
          } as SphereActivityPage;
        })
      );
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
