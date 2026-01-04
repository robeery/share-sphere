import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { SphereService, Sphere } from '../../services/sphere.service';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit {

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

  explorerItems = [
    { name: 'Documents' },
    { name: 'Photos' },
    { name: 'Projects' }
  ];


  private router = inject(Router);
  private sphereService = inject(SphereService);
  private authService = inject(AuthService);

  ngOnInit() {
    this.loadUserData();
    this.loadUserSpheres();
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
        this.spheres = data;
        console.log('Spheres loaded in sidebar:', this.spheres);
      },
      error: (err) => console.error('Error loading spheres in sidebar:', err)
    });
  }

  toggleSpheres() { this.isSpheresExpanded = !this.isSpheresExpanded; }
  toggleExplorer() { this.isExplorerExpanded = !this.isExplorerExpanded; }

  selectSphere(sphere: Sphere) {
    this.selectedSphere = sphere;
    // this.router.navigate(['/sphere', sphere.id]);
  }

  goHome() {
    this.selectedSphere = null;
    this.router.navigate(['/dashboard']);
  }


  logout() {
    this.authService.logout();
  }
}
