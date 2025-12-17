import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SphereService } from '../../services/sphere.service';

@Component({
  selector: 'app-create-sphere',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create.sphere.html',
  styleUrl: './create.sphere.scss'
})
export class CreateSphereComponent {
  sphereForm: FormGroup;
  isSubmitting = false;

  private fb = inject(FormBuilder);
  private sphereService = inject(SphereService);
  private router = inject(Router);

  constructor() {
    this.sphereForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.maxLength(200)]]
    });
  }

  get f() { return this.sphereForm.controls; }

  onSubmit() {
    if (this.sphereForm.invalid) return;

    this.isSubmitting = true;

    const { name, description } = this.sphereForm.value;

    this.sphereService.createSphere(name, description).subscribe({
      next: () => {
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        console.error(err);
        this.isSubmitting = false;
      }
    });
  }
}