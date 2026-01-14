import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService, MfaSetupResponse } from '../../services/auth';
import { DialogComponent } from '../dialog/dialog.component';

@Component({
  selector: 'app-mfa-setup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogComponent],
  templateUrl: './mfa-setup.html',
  styleUrl: './mfa-setup.scss'
})
export class MfaSetupComponent implements OnInit {
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  // UI states
  isMfaEnabled = false;
  showQrCode = false;
  isDialogOpen = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  // Data for QR
  qrData: MfaSetupResponse | null = null;

  // Verification form
  verifyForm: FormGroup;

  constructor() {
    this.verifyForm = this.fb.group({
      code: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });
  }

  ngOnInit() {
    // Check if the user already has MFA enabled
    const user = this.authService.getUserInfo();
    if (user && user.mfaEnabled) {
      this.isMfaEnabled = true;
    }
  }

  // 1. Start Setup (Request QR)
  startSetup() {
    this.isLoading = true;
    this.errorMessage = '';
    this.isDialogOpen = true; // Open dialog immediately

    this.authService.enable2FA().subscribe({
      next: (res) => {
        this.qrData = res;
        this.showQrCode = true;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Could not generate QR Code. Please try again.';
        this.isLoading = false;
        this.isDialogOpen = false; // Close dialog on error
        this.cdr.detectChanges();
      }
    });
  }

  // 2. Verify Code
  verifyCode() {
    if (this.verifyForm.invalid) return;

    this.isLoading = true;
    this.errorMessage = '';
    const code = this.verifyForm.get('code')?.value;

    this.authService.verify2FA(code).subscribe({
      next: () => {
        // Success!
        this.isLoading = false;
        this.showQrCode = false;
        this.isDialogOpen = false;
        this.isMfaEnabled = true;
        this.successMessage = 'Success! Two-Factor Authentication is enabled.';

        // Update local state in AuthService so the rest of the app knows
        this.authService.setMfaActive();
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Invalid code. Check Google Authenticator and try again.';
        this.verifyForm.reset({ code: '' });
        this.verifyForm.markAsPristine();
        this.verifyForm.markAsUntouched();
        this.cdr.detectChanges();
      }
    });
  }

  cancelSetup() {
    this.showQrCode = false;
    this.isDialogOpen = false;
    this.qrData = null;
    this.verifyForm.reset();
    this.errorMessage = '';
  }

  closeDialog() {
    this.cancelSetup();
  }
}
