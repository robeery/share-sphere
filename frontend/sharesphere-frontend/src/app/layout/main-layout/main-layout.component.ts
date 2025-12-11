import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent {

  user = {
    initials: 'RC',
    name: 'Robert C.'
  };

  isSpheresExpanded = true;
  isExplorerExpanded = true;

  spheres = [
    { name: 'Firma X', id: 1 },
    { name: 'Familie', id: 2 },
    { name: 'Proiect Scoala', id: 3 }
  ];

  selectedSphere: any = this.spheres[0];

  explorerItems = [
    { name: 'Documents' },
    { name: 'Photos' },
    { name: 'Projects' }
  ];

  constructor(private router: Router) {}

  toggleSpheres() { this.isSpheresExpanded = !this.isSpheresExpanded; }
  toggleExplorer() { this.isExplorerExpanded = !this.isExplorerExpanded; }

  selectSphere(sphere: any) {
    this.selectedSphere = sphere;
  }

  goHome() {
    this.selectedSphere = null;
    this.router.navigate(['/dashboard']);
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}

