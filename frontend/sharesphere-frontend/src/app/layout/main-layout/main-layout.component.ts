import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { SphereService, Sphere } from '../../services/sphere.service';
import { AuthService } from '../../services/auth';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {

  // User Data
  user = {
    initials: '',
    name: ''
  };

  isSpheresExpanded = true;
  isExplorerExpanded = true;

  // Sphere List
  spheres: Sphere[] = [];
  selectedSphere: Sphere | null = null;

  // UI state
  isInSphereContext = false;
  currentSphereId: number | null = null;

  explorerItems = [
    { name: 'Documents' },
    { name: 'Photos' },
    { name: 'Projects' }
  ];


  private router = inject(Router);
  private sphereService = inject(SphereService);
  private authService = inject(AuthService);

  private navSub?: Subscription;

  ngOnInit() {
    this.loadUserData();
    this.loadUserSpheres();

    // Keep header buttons/title in sync with the current route.
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.syncRouteContext());

    // Initial sync
    this.syncRouteContext();
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  private syncRouteContext(): void {
    const url = this.router.url;
    const match = url.match(/\/sphere\/(\d+)/);

    if (match) {
      this.isInSphereContext = true;
      this.currentSphereId = parseInt(match[1], 10);

      // Ensure selectedSphere points to the current sphere (so header title shows sphere name).
      const existing = this.spheres.find(s => s.id === this.currentSphereId) || null;
      if (existing) {
        this.selectedSphere = existing;
      }
    } else {
      this.isInSphereContext = false;
      this.currentSphereId = null;
      this.selectedSphere = null;
    }
  }

  loadUserData() {

    const userInfo = this.authService.getUserInfo();

    if (userInfo && userInfo.firstName && userInfo.lastName) {

      this.user.name = `${userInfo.firstName} ${userInfo.lastName}`;

      const firstInitial = userInfo.firstName.charAt(0).toUpperCase();
      const lastInitial = userInfo.lastName.charAt(0).toUpperCase();
      this.user.initials = `${firstInitial}${lastInitial}`;
    } else {
      this.user.name = 'User';
      this.user.initials = 'U';
    }
  }

  loadUserSpheres() {
    this.sphereService.getMySpheres().subscribe({
      next: (data) => {
        // Defer assignment to avoid ExpressionChangedAfterItHasBeenCheckedError in dev mode.
        queueMicrotask(() => {
          this.spheres = data;
          console.log('Spheres loaded in sidebar:', this.spheres);

          // After loading spheres, re-sync route context so selectedSphere updates.
          this.syncRouteContext();
        });
      },
      error: (err) => console.error('Error loading spheres in sidebar:', err)
    });
  }

  toggleSpheres() { this.isSpheresExpanded = !this.isSpheresExpanded; }
  toggleExplorer() { this.isExplorerExpanded = !this.isExplorerExpanded; }

  selectSphere(sphere: Sphere) {
    this.selectedSphere = sphere;
    this.router.navigate(['/sphere', sphere.id]);
  }

  goHome() {
    this.selectedSphere = null;
    this.router.navigate(['/dashboard']);
  }

  goToActivity(): void {
    if (!this.currentSphereId) return;
    this.router.navigate(['/sphere', this.currentSphereId, 'activity']);
  }


  logout() {
    this.authService.logout();
  }
}
