import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AdminUser {
  id: number;
  email: string;
  fullName: string;
  mobileNumber: string;
  role: string;
  isActive: boolean;
  createdOn: string;
  createdBy?: {
    id: number;
    fullName: string;
  };
}

export interface CreateAdminRequest {
  email: string;
  password: string;
  fullName: string;
  mobileNumber?: string;
}

export interface UpdateAdminRequest {
  mobileNumber: string;
}

@Injectable({ providedIn: 'root' })
export class SuperAdminService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get all admin users
  getAllAdmins(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.apiUrl}/super-admin/admins`);
  }

  // Get admin by ID
  getAdminById(id: number): Observable<AdminUser> {
    return this.http.get<AdminUser>(`${this.apiUrl}/super-admin/admins/${id}`);
  }

  // Create new admin
  createAdmin(adminData: CreateAdminRequest): Observable<AdminUser> {
    return this.http.post<AdminUser>(`${this.apiUrl}/super-admin/admins`, adminData);
  }

  // Update admin
  updateAdmin(id: number, data: UpdateAdminRequest): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/super-admin/admins/${id}`, data);
  }

  // Deactivate admin
  deactivateAdmin(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/super-admin/admins/${id}/deactivate`, {});
  }

  // Activate admin
  activateAdmin(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/super-admin/admins/${id}/activate`, {});
  }
}