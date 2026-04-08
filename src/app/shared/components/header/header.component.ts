import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  isLoggedIn = false;
  userName = '';
  userRole = '';
  isMenuOpen = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      if (user) {
        this.userName = user.name;
        this.userRole = user.role;
      }
      console.log('Header - User role:', this.userRole);
    });
  }

  logout(): void {
    this.authService.logout();
    this.toastr.success('Logged out successfully', 'Goodbye!');
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  isAdmin(): boolean {
    return this.userRole === 'ROLE_ADMIN' || this.userRole === 'ROLE_SUPER_ADMIN';
  }

  isSuperAdmin(): boolean {
    return this.userRole === 'ROLE_SUPER_ADMIN';
  }

  isRegularUser(): boolean {
    return this.userRole === 'ROLE_USER';
  }
}