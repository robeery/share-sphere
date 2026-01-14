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

  requiresTwoFactor = false;

  // New: avoid double submit while request in flight
  isSubmitting = false;

  // Inline UI messages (avoid window.alert in Electron which can break focus)
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
      code: ['']
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';

    // If user edits the code after a failed attempt, clear the submitted state
    this.loginForm.get('code')?.valueChanges.subscribe(() => {
      if (this.requiresTwoFactor) {
        this.isSubmitted = false;
      }
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit() {
    if (this.isSubmitting) return;

    // Clear old errors
    this.errorMessage = '';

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

    this.isSubmitting = true;

    // Send the data (Email + Pass + optional Code)
    this.authService.login(this.loginForm.value).subscribe({
      next: (response: any) => {
        this.isSubmitting = false;
        this.errorMessage = '';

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
        this.isSubmitting = false;
        this.isSubmitted = false;

        console.error('Login failed:', error);

        // If the entered code is wrong
        if (this.requiresTwoFactor && error.status === 401) {
          this.errorMessage = 'Invalid 2FA code. Please try again.';
          this.loginForm.get('code')?.reset('');
          this.loginForm.get('code')?.markAsPristine();
          this.loginForm.get('code')?.markAsUntouched();
          this.loginForm.get('code')?.updateValueAndValidity();

          // Restore focus back to the code input after the UI updates (Electron-friendly)
          setTimeout(() => {
            const el = document.querySelector('input[formControlName="code"]') as HTMLInputElement | null;
            el?.focus();
          }, 0);
        } else {
          this.errorMessage = 'Login failed. Check your credentials.';
          // In case the user typed a wrong password, keep email but clear password
          this.loginForm.get('password')?.reset('');
          this.loginForm.get('password')?.markAsPristine();
          this.loginForm.get('password')?.markAsUntouched();
          this.loginForm.get('password')?.updateValueAndValidity();

          setTimeout(() => {
            const el = document.querySelector('input[formControlName="password"]') as HTMLInputElement | null;
            el?.focus();
          }, 0);
        }
      }
    });
  }
}
