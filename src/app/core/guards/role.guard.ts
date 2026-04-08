import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService, 
    private router: Router,
    private toastr: ToastrService
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles = route.data['roles'];
    const userRole = this.authService.getUserRole();
    
    console.log('RoleGuard - Expected roles:', expectedRoles);
    console.log('RoleGuard - User role:', userRole);
    
    if (!expectedRoles || expectedRoles.length === 0) {
      return true;
    }
    
    if (expectedRoles.includes(userRole)) {
      return true;
    }
    
    this.toastr.error('You do not have permission to access this page', 'Access Denied');
    
    // Redirect based on role
    if (this.authService.isAdmin()) {
      this.router.navigate(['/admin/dashboard']);
    } else if (this.authService.isLoggedIn()) {
      this.router.navigate(['/user/destinations']);
    } else {
      this.router.navigate(['/auth/login']);
    }
    return false;
  }
}