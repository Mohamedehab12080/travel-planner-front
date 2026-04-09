import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  fullName: string;
  email: string;
  role: string;
  expiresIn: number;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  mobileNumber?: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ActivationResponse {
  success: boolean;
  message: string;
  redirectUrl?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = environment.apiUrl;
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const savedUser = localStorage.getItem(environment.userKey);
    const savedToken = localStorage.getItem(environment.tokenKey);
    console.log('🔐 AuthService Init - Token exists:', !!savedToken);
    console.log('🔐 AuthService Init - User exists:', !!savedUser);
    
    if (savedUser) {
      const user = JSON.parse(savedUser);
      if (user.role && !user.role.startsWith('ROLE_')) {
        user.role = `ROLE_${user.role}`;
      }
      this.currentUserSubject.next(user);
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    console.log('🔐 AuthService.login - Attempting login for:', credentials.email);
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => {
        console.log('🔐 AuthService.login - Response received');
        console.log('🔐 AuthService.login - Has token:', !!response.token);
        console.log('🔐 AuthService.login - Role from backend:', response.role);
        
        if (response && response.token) {
          localStorage.setItem(environment.tokenKey, response.token);
          console.log('🔐 AuthService.login - Token stored in localStorage');
          
          let role = response.role;
          if (role && !role.startsWith('ROLE_')) {
            role = `ROLE_${role}`;
          }
          
          const userData = {
            id: response.userId,
            name: response.fullName,
            email: response.email,
            role: role
          };
          localStorage.setItem(environment.userKey, JSON.stringify(userData));
          console.log('🔐 AuthService.login - User data stored:', userData);
          
          this.currentUserSubject.next(userData);
          
          const storedToken = localStorage.getItem(environment.tokenKey);
          console.log('🔐 AuthService.login - Verification - Token stored successfully:', !!storedToken);
        } else {
          console.error('🔐 AuthService.login - No token in response!');
        }
      })
    );
  }

  register(userData: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, userData);
  }

  forgotPassword(email: string): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(`${this.apiUrl}/auth/forgot-password`, { email });
  }

  verifyActivationToken(token: string): Observable<ActivationResponse> {
    return this.http.get<ActivationResponse>(`${this.apiUrl}/auth/activate/verify`, { 
      params: { token } 
    });
  }

  activateAccount(token: string): Observable<ActivationResponse> {
    return this.http.get<ActivationResponse>(`${this.apiUrl}/auth/activate`, { 
      params: { token } 
    });
  }

  verifyResetToken(token: string): Observable<ActivationResponse> {
    return this.http.get<ActivationResponse>(`${this.apiUrl}/auth/reset-verify`, { params: { token } });
  }

  resetPassword(data: ResetPasswordRequest): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(`${this.apiUrl}/auth/reset-password`, data);
  }

  resendActivationEmail(email: string): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(`${this.apiUrl}/auth/resend-activation`, null, { 
      params: { email } 
    });
  }

  logout(): void {
    console.log('🔐 AuthService.logout - Logging out');
    
    const token = this.getToken();
    if (token) {
      this.http.post(`${this.apiUrl}/auth/logout`, {}).subscribe({
        next: () => {
          console.log('🔐 AuthService.logout - Logout API call successful');
          this.clearAuthData();
        },
        error: (error) => {
          console.warn('🔐 AuthService.logout - Logout API call failed, clearing locally anyway');
          this.clearAuthData();
        }
      });
    } else {
      this.clearAuthData();
    }
  }

  private clearAuthData(): void {
    localStorage.removeItem(environment.tokenKey);
    localStorage.removeItem(environment.userKey);
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    const token = localStorage.getItem(environment.tokenKey);
    console.log('🔐 AuthService.getToken - Token exists:', !!token);
    return token;
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    const isLoggedIn = !!token;
    console.log('🔐 AuthService.isLoggedIn:', isLoggedIn);
    return isLoggedIn;
  }

  getUserRole(): string {
    const user = this.currentUserSubject.value;
    const role = user?.role || '';
    console.log('🔐 AuthService.getUserRole:', role);
    return role;
  }

  isAdmin(): boolean {
    const role = this.getUserRole();
    return role === 'ROLE_ADMIN' || role === 'ROLE_SUPER_ADMIN';
  }

  isSuperAdmin(): boolean {
    const role = this.getUserRole();
    return role === 'ROLE_SUPER_ADMIN';
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }
}