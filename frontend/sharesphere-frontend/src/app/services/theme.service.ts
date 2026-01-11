import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  public darkMode$ = this.darkModeSubject.asObservable();
  private platformId = inject(PLATFORM_ID);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const savedMode = localStorage.getItem('darkMode');
      if (savedMode === 'true') {
        this.enableDarkMode();
      }
    }
  }

  enableDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('darkMode', 'true');
    }
    this.darkModeSubject.next(true);
  }

  disableDarkMode() {
    if (isPlatformBrowser(this.platformId)) {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('darkMode', 'false');
    }
    this.darkModeSubject.next(false);
  }

  toggleDarkMode() {
    if (this.darkModeSubject.value) {
      this.disableDarkMode();
    } else {
      this.enableDarkMode();
    }
  }

  isDarkMode(): boolean {
    return this.darkModeSubject.value;
  }
}