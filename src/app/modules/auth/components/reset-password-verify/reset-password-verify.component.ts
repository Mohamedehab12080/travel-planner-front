import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reset-password-verify',
  templateUrl: './reset-password-verify.component.html',
  styleUrls: ['./reset-password-verify.component.css']
})
export class ResetPasswordVerifyComponent implements OnInit {
  isLoading = true;
  isSuccess = false;
  message = '';
  redirectUrl = '';
  token: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParams['token'];
    console.log('Reset verification token:', this.token);
    console.log('Current URL:', window.location.href);
    
    if (!this.token) {
      this.toastr.error('Invalid reset link. Please request a new one.', 'Error');
      this.router.navigate(['/auth/forgot-password']);
      return;
    }

    this.verifyToken();
  }

  verifyToken(): void {
    this.isLoading = true;
    this.authService.verifyResetToken(this.token).subscribe({
      next: (response) => {
        console.log('Verification response:', response);
        this.isLoading = false;
        this.isSuccess = response.success;
        this.message = response.message;
        
        if (response.success) {
          this.toastr.success(response.message, 'Verification Successful');
          // Store token in localStorage temporarily for reset
          localStorage.setItem('reset_token', this.token);
          
          // Use the full path with /auth prefix
          const resetPath = '/auth/reset-password';
          console.log('Redirecting to:', resetPath);
          
          setTimeout(() => {
            // Navigate with the token as query parameter
            this.router.navigate([resetPath], { 
              queryParams: { token: this.token } 
            });
          }, 2000);
        } else {
          this.toastr.error(response.message, 'Verification Failed');
          setTimeout(() => {
            this.router.navigate(['/auth/forgot-password']);
          }, 2000);
        }
      },
      error: (error) => {
        console.error('Verification error:', error);
        this.isLoading = false;
        this.isSuccess = false;
        this.message = error.error?.messageEn || 'Token verification failed. Please request a new reset link.';
        this.toastr.error(this.message, 'Error');
        setTimeout(() => {
          this.router.navigate(['/auth/forgot-password']);
        }, 2000);
      }
    });
  }

  goToForgotPassword(): void {
    this.router.navigate(['/auth/forgot-password']);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}