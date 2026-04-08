import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
    
    // Check if already logged in
    if (this.authService.isLoggedIn()) {
      console.log('Already logged in, redirecting...');
      this.redirectBasedOnRole();
    }
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      Object.keys(this.loginForm.controls).forEach(key => {
        this.loginForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.isLoading = true;
    console.log('Attempting login with:', this.loginForm.value.email);
    
    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        console.log('Login successful! Response:', response);
        this.toastr.success(`Welcome back, ${response.fullName}!`, 'Login Successful');
        this.isLoading = false;
        
        // Small delay to ensure toastr is shown
        setTimeout(() => {
          this.redirectBasedOnRole();
        }, 500);
      },
      error: (error) => {
        console.error('Login error:', error);
        this.toastr.error(error.error?.messageEn || 'Invalid credentials', 'Login Failed');
        this.isLoading = false;
      }
    });
  }

  redirectBasedOnRole(): void {
    const role = this.authService.getUserRole();
    console.log('Current user role:', role);
    
    if (role === 'ROLE_ADMIN' || role === 'ROLE_SUPER_ADMIN') {
      console.log('Redirecting to admin dashboard');
      this.router.navigate(['/admin/dashboard']).then(success => {
        console.log('Navigation success:', success);
        if (!success) {
          console.error('Navigation failed to admin dashboard');
        }
      });
    } else {
      console.log('Redirecting to user destinations');
      this.router.navigate(['/user/destinations']).then(success => {
        console.log('Navigation success:', success);
        if (!success) {
          console.error('Navigation failed to user destinations');
        }
      });
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
}