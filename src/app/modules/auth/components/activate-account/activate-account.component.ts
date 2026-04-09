import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-activate-account',
  templateUrl: './activate-account.component.html',
  styleUrls: ['./activate-account.component.css']
})
export class ActivateAccountComponent implements OnInit {
  isLoading = true;
  isSuccess = false;
  isError = false;
  isExpired = false;
  message = '';
  countdown = 3;
  showResendForm = false;
  resendForm: FormGroup;
  isResending = false;
  tokenEmail: string = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.resendForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    const token = this.route.snapshot.queryParams['token'];
    
    this.tokenEmail = this.route.snapshot.queryParams['email'] || '';
    
    console.log('Activation token from URL:', token);
    console.log('Email from URL:', this.tokenEmail);
    
    if (!token || token === 'undefined' || token === 'null' || token === '') {
      this.isLoading = false;
      this.isError = true;
      this.isExpired = true;
      this.isSuccess = false;
      this.message = 'Invalid activation link. No token provided.';
      this.toastr.error('Invalid activation link', 'Error');
      return;
    }

    // Call the verify endpoint to check the token
    this.verifyActivationToken(token);
  }

  verifyActivationToken(token: string): void {

    this.authService.verifyActivationToken(token).subscribe({
      next: (response) => {
        console.log('Verification response:', response);
        
        this.isLoading = false;
        
        if (response.success) {
          this.isSuccess = true;
          this.isError = false;
          this.isExpired = false;
          this.message = response.message || 'Your account has been activated successfully!';
          this.toastr.success(this.message, 'Account Activated');
          
          // Start countdown and redirect to login
          this.startCountdownAndRedirect();
        } else {
          this.isSuccess = false;
          this.isError = true;
          // Check if the error message indicates expiration
          const errorMsg = response.message || 'Account activation failed.';
          if (errorMsg.toLowerCase().includes('expired') || errorMsg.toLowerCase().includes('expir')) {
            this.isExpired = true;
          } else {
            this.isExpired = false;
          }
          this.message = errorMsg;
          this.toastr.error(this.message, 'Activation Failed');
        }
      },
      error: (error) => {
        console.error('Verification error:', error);
        
        this.isLoading = false;
        this.isSuccess = false;
        this.isError = true;
        this.message = error.error?.messageEn || error.error?.message || 'Account activation failed. The link may be expired or invalid.';
        this.toastr.error(this.message, 'Activation Failed');
        
        // Check if the error indicates token expiration
        if (this.message.toLowerCase().includes('expired') || 
            this.message.toLowerCase().includes('expir') ||
            this.message.toLowerCase().includes('invalid')) {
          this.isExpired = true;
        }
      }
    });
  }

  startCountdownAndRedirect(): void {
    const interval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(interval);
        this.router.navigate(['/auth/login']);
      }
    }, 1000);
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  toggleResendForm(): void {
    this.showResendForm = !this.showResendForm;
    if (this.tokenEmail) {
      this.resendForm.patchValue({ email: this.tokenEmail });
    }
  }

  resendActivationEmail(): void {
    if (this.resendForm.invalid) {
      this.resendForm.markAllAsTouched();
      this.toastr.warning('Please enter a valid email address', 'Validation Error');
      return;
    }

    const email = this.resendForm.get('email')?.value;
    this.isResending = true;

    this.authService.resendActivationEmail(email).subscribe({
      next: (response) => {
        console.log('Resend response:', response);
        this.isResending = false;
        this.showResendForm = false;
        this.toastr.success(response.message || 'Activation email sent successfully! Please check your inbox.', 'Email Sent');
        
        // Reset form
        this.resendForm.reset();
      },
      error: (error) => {
        console.error('Resend error:', error);
        this.isResending = false;
        const errorMsg = error.error?.messageEn || error.error?.message || 'Failed to resend activation email. Please try again.';
        this.toastr.error(errorMsg, 'Error');
      }
    });
  }
}