import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  isLoading = false;
  token: string = '';
  showPassword = false;
  showConfirmPassword = false;
  isTokenValid = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.resetForm = this.fb.group({
      newPassword: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],
      confirmPassword: ['', [
        Validators.required
      ]]
    }, { 
      validators: this.passwordMatchValidator 
    });
  }

      ngOnInit(): void {
      console.log('ResetPasswordComponent - ngOnInit called');
      console.log('Full URL:', window.location.href);
      console.log('Query params:', this.route.snapshot.queryParams);
      
      // Get token from URL query params (passed from verify component)
      this.token = this.route.snapshot.queryParams['token'];
      console.log('Reset token from URL query params:', this.token);
      
      if (!this.token) {
        // Try to get from localStorage as fallback
        this.token = localStorage.getItem('reset_token') || '';
        console.log('Reset token from localStorage:', this.token);
      }
      
      if (!this.token) {
        this.isTokenValid = false;
        this.toastr.error('Invalid reset link. Please request a new one.', 'Error');
        setTimeout(() => {
          this.router.navigate(['/auth/forgot-password']);
        }, 3000);
      } else {
        console.log('Token is present, showing reset form');
      }
    }

  // Custom validator to check if passwords match
  passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('newPassword')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { mismatch: true };
  }

  // Helper methods for template validation display
  getPasswordValue(): string {
    return this.resetForm.get('newPassword')?.value || '';
  }

  hasPasswordValue(): boolean {
    return this.getPasswordValue().length > 0;
  }

  isValidLength(): boolean {
    return this.getPasswordValue().length >= 8;
  }

  hasLowerCase(): boolean {
    return /[a-z]/.test(this.getPasswordValue());
  }

  hasUpperCase(): boolean {
    return /[A-Z]/.test(this.getPasswordValue());
  }

  hasDigit(): boolean {
    return /\d/.test(this.getPasswordValue());
  }

  hasSpecialChar(): boolean {
    return /[@$!%*?&]/.test(this.getPasswordValue());
  }

  getPasswordStrength(): string {
    const password = this.getPasswordValue();
    if (password.length === 0) return '';
    
    const checks = [
      this.isValidLength(),
      this.hasLowerCase(),
      this.hasUpperCase(),
      this.hasDigit(),
      this.hasSpecialChar()
    ];
    
    const strength = checks.filter(Boolean).length;
    
    if (strength === 5 && password.length >= 10) return 'Strong';
    if (strength >= 3 && password.length >= 8) return 'Medium';
    return 'Weak';
  }

  onSubmit(): void {
    if (!this.token) {
      this.toastr.error('Invalid reset token', 'Error');
      return;
    }

    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const resetData = {
      token: this.token,
      newPassword: this.resetForm.get('newPassword')?.value,
      confirmPassword: this.resetForm.get('confirmPassword')?.value
    };

    console.log('Submitting password reset...');

    this.authService.resetPassword(resetData).subscribe({
      next: (response) => {
        this.isLoading = false;
        // Clear the stored token
        localStorage.removeItem('reset_token');
        
        this.toastr.success(response.message || 'Password reset successfully! Please login with your new password.', 'Success');
        
        // Redirect to login after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 2000);
      },
      error: (error) => {
        this.isLoading = false;
        const errorMsg = error.error?.messageEn || error.error?.message || 'Failed to reset password';
        this.toastr.error(errorMsg, 'Error');
      }
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}