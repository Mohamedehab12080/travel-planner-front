import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-activate-account',
  templateUrl: './activate-account.component.html',
  styleUrls: ['./activate-account.component.css']
})
export class ActivateAccountComponent implements OnInit {
  isLoading = true;
  isSuccess = false;
  message = '';
  redirectUrl = '';

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParams['token'];
    if (!token) {
      this.toastr.error('Invalid activation link', 'Error');
      this.router.navigate(['/auth/login']);
      return;
    }

    this.authService.activateAccount(token).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.isSuccess = response.success;
        this.message = response.message;
        this.redirectUrl = response.redirectUrl || '/auth/login';
        
        if (response.success) {
          this.toastr.success(response.message, 'Account Activated');
          setTimeout(() => {
            this.router.navigate([this.redirectUrl]);
          }, 3000);
        } else {
          this.toastr.error(response.message, 'Activation Failed');
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.isSuccess = false;
        this.message = error.error?.messageEn || 'Account activation failed';
        this.toastr.error(this.message, 'Error');
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }

  resendActivation(): void {
    // This would need email from somewhere, typically stored in state
    this.toastr.info('Please contact support to resend activation email', 'Info');
  }
}