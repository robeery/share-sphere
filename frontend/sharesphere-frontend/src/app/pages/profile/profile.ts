import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { MfaSetupComponent } from '../../components/mfa-setup/mfa-setup';
import { ThemeService } from '../../services/theme.service';
import { ApiConfigService } from '../../services/api-config.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, MfaSetupComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private themeService = inject(ThemeService);
  private apiConfig = inject(ApiConfigService);

  private get apiUrl(): string {
    return this.apiConfig.api('/api/users');
  }

  userInfo: any = null;
  stats = {
    spheresOwned: 0,
    spheresMember: 0,
    filesUploaded: 0
  };

  isDarkMode = false;
  showDarkModeDialog = false;

  ngOnInit() {
    console.log('ProfileComponent initialized - loading data');
    this.loadUserProfile();
    this.loadUserStats();

    // Initialize dark mode state
    this.isDarkMode = this.themeService.isDarkMode();
  }

  loadUserProfile() {
    this.userInfo = this.authService.getUserInfo();
  }

  loadUserStats() {
    this.http.get<any>(`${this.apiUrl}/stats`).subscribe({
      next: (stats) => {
        console.log('Stats received from API:', stats);
        this.stats.spheresOwned = stats.spheresOwned;
        this.stats.spheresMember = stats.spheresMember;
        this.stats.filesUploaded = stats.filesUploaded;
        console.log('Stats updated:', this.stats);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading user stats:', err)
    });
  }

  goToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  onDarkModeToggle() {
    if (this.isDarkMode) {
      this.showDarkModeDialog = true;
    } else {
      // Disable dark mode immediately
      this.themeService.disableDarkMode();
    }
  }

  confirmDarkMode() {
    this.themeService.enableDarkMode();
    this.showDarkModeDialog = false;
  }

  cancelDarkMode() {
    this.isDarkMode = false;
    this.showDarkModeDialog = false;
  }
}
