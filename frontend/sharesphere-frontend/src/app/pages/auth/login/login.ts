import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  loginForm: FormGroup;
  isSubmitted = false;
  returnUrl: string = '/dashboard';
  
  // New state: Require 2FA?
  requiresTwoFactor = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    // Also add 'code' field (initially optional)
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      code: [''] 
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    this.isSubmitted = true;

    // Partial validation:
    // If not in 2FA mode, validate only email and password.
    // If in 2FA mode, validate the code as well.
    if (this.requiresTwoFactor && this.loginForm.get('code')?.invalid) {
       return;
    }
    if (!this.requiresTwoFactor && (this.f['email'].invalid || this.f['password'].invalid)) {
       return;
    }

    // Send the data (Email + Pass + optional Code)
    this.authService.login(this.loginForm.value).subscribe({
      next: (response: any) => {
        
        // CASE 1: Backend requests 2FA (Status 202 or specific message)
        if (response.message === '2FA Required') {
          this.requiresTwoFactor = true;
          this.isSubmitted = false; // Reset the submitted state for the new step
          
          // Make the code field required now
          this.loginForm.get('code')?.setValidators([Validators.required, Validators.pattern('^[0-9]{6}$')]);
          this.loginForm.get('code')?.updateValueAndValidity();
          return;
        }

        // CASE 2: Successful login (we have a token)
        if (response.token) {
          console.log('Login successful');
          this.router.navigateByUrl(this.returnUrl);
        }
      },
      error: (error) => {
        console.error('Login failed:', error);
        
        // If the entered code is wrong
        if (this.requiresTwoFactor && error.status === 401) {
           alert('Invalid 2FA Code. Please try again.');
           this.loginForm.get('code')?.reset();
        } else {
           alert('Login failed. Check credentials.');
        }
      }
    });
  }
}