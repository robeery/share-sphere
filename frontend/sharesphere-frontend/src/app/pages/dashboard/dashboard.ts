import { ChangeDetectorRef, Component } from '@angular/core';
import { OnInit, inject } from '@angular/core';
import { SphereService, Sphere } from '../../services/sphere.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MfaSetupComponent } from '../../components/mfa-setup/mfa-setup';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MfaSetupComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})

export class DashboardComponent implements OnInit {
  spheres: Sphere[] = [];
  private cdr = inject(ChangeDetectorRef);
  isLoading: boolean = true;
  private sphereService = inject(SphereService);

  ngOnInit() {
    this.sphereService.getMySpheres().subscribe({
      next: (data: Sphere[]) => {
        this.spheres = data;
        this.isLoading = false;
        console.log('Spheres loaded:', this.spheres);
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error loading spheres:', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}