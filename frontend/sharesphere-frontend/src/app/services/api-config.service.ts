import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, timeout } from 'rxjs';

export interface AppRuntimeConfig {
  apiBaseUrl: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiConfigService {
  private http = inject(HttpClient);

  private config: AppRuntimeConfig = {
    apiBaseUrl: 'http://localhost:8080'
  };

  async load(): Promise<void> {
    // Served from Angular `public/` -> available as `/config.json`
    try {
      const cfg = await firstValueFrom(
        this.http.get<Partial<AppRuntimeConfig>>('/config.json').pipe(timeout(1500))
      );
      if (cfg?.apiBaseUrl && typeof cfg.apiBaseUrl === 'string') {
        this.config.apiBaseUrl = cfg.apiBaseUrl.replace(/\/$/, '');
      }
    } catch {
      // Keep defaults
    }
  }

  get apiBaseUrl(): string {
    return this.config.apiBaseUrl;
  }

  api(path: string): string {
    const base = this.apiBaseUrl;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalizedPath}`;
  }
}
