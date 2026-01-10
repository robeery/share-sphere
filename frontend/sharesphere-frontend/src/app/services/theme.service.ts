import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkModeSubject = new BehaviorSubject<boolean>(false);
  public darkMode$ = this.darkModeSubject.asObservable();

  constructor() {
    // Load saved preference
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'true') {
      this.enableDarkMode();
    }
  }

  enableDarkMode() {
    document.body.classList.add('dark-mode');
    this.darkModeSubject.next(true);
    localStorage.setItem('darkMode', 'true');
  }

  disableDarkMode() {
    document.body.classList.remove('dark-mode');
    this.darkModeSubject.next(false);
    localStorage.setItem('darkMode', 'false');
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
