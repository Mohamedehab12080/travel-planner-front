import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../../environments/environment';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private excludedUrls = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password', '/auth/activate'];
  
  constructor(
    private router: Router,
    private toastr: ToastrService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Get token from localStorage
    const token = localStorage.getItem(environment.tokenKey);
    
    console.log('🔐 AuthInterceptor - Request URL:', req.url);
    console.log('🔐 AuthInterceptor - Token exists:', !!token);
    
    // Clone the request and add authorization header if token exists
    let authReq = req;
    if (token) {
      authReq = req.clone({
        setHeaders: { 
          Authorization: `Bearer ${token}`
        }
      });
      console.log('🔐 AuthInterceptor - Added Authorization header');
    } else {
      console.warn('🔐 AuthInterceptor - No token found');
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        console.error('❌ HTTP Error:', error.status, error.statusText);
        console.error('❌ Error URL:', req.url);
        console.error('❌ Error Details:', error);
        
        // Check if this URL should be excluded from 401 redirect
        const isExcludedUrl = this.excludedUrls.some(url => req.url.includes(url));
        
        if (error.status === 401 && !isExcludedUrl) {
          console.warn('⚠️ 401 Unauthorized - Clearing session and redirecting to login');
          
          // Clear stored data
          localStorage.removeItem(environment.tokenKey);
          localStorage.removeItem(environment.userKey);
          
          this.toastr.error('Session expired. Please login again.', 'Unauthorized');
          
          // Redirect to login page
          this.router.navigate(['/auth/login']);
        }
        
        // Handle 403 Forbidden
        if (error.status === 403) {
          console.warn('⚠️ 403 Forbidden - Access denied');
          this.toastr.error(error.error?.messageEn || 'You do not have permission to perform this action', 'Access Denied');
        }
        
        // Handle 400 Bad Request with validation errors
        if (error.status === 400 && error.error?.reqBodyErrors) {
          error.error.reqBodyErrors.forEach((err: string) => {
            this.toastr.error(err, 'Validation Error');
          });
        }
        
        return throwError(() => error);
      })
    );
  }
}