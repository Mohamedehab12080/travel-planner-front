import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { SuperAdminService, AdminUser, CreateAdminRequest } from '../../../../../core/services/super-admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-admin-management',
  templateUrl: './admin-management.component.html',
  styleUrls: ['./admin-management.component.css']
})
export class AdminManagementComponent implements OnInit {
  admins: AdminUser[] = [];
  filteredAdmins: AdminUser[] = [];
  isLoading = false;
  showCreateModal = false;
  showEditModal = false;
  selectedAdmin: AdminUser | null = null;
  createForm: FormGroup;
  editForm: FormGroup;
  
  // Search and filter properties
  searchQuery: string = '';
  statusFilter: string = 'all'; // 'all', 'active', 'inactive'

  constructor(
    private superAdminService: SuperAdminService,
    private fb: FormBuilder,
    private toastr: ToastrService
  ) {
    this.createForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      mobileNumber: ['']
    });

    this.editForm = this.fb.group({
      mobileNumber: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.loadAdmins();
  }

  loadAdmins(): void {
    this.isLoading = true;
    this.superAdminService.getAllAdmins().subscribe({
      next: (admins) => {
        this.admins = admins;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to load admins', 'Error');
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.admins];
    
    // Apply status filter
    if (this.statusFilter === 'active') {
      filtered = filtered.filter(admin => admin.isActive === true);
    } else if (this.statusFilter === 'inactive') {
      filtered = filtered.filter(admin => admin.isActive === false);
    }
    
    // Apply search query (name, email, or phone)
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(admin => 
        admin.fullName.toLowerCase().includes(query) ||
        admin.email.toLowerCase().includes(query) ||
        (admin.mobileNumber && admin.mobileNumber.toLowerCase().includes(query))
      );
    }
    
    this.filteredAdmins = filtered;
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.statusFilter = 'all';
    this.applyFilters();
  }

  getFilteredCount(): number {
    return this.filteredAdmins.length;
  }

  getActiveCount(): number {
    return this.filteredAdmins.filter(admin => admin.isActive).length;
  }

  getInactiveCount(): number {
    return this.filteredAdmins.filter(admin => !admin.isActive).length;
  }

  getTotalCount(): number {
    return this.admins.length;
  }

  openCreateModal(): void {
    this.createForm.reset();
    this.showCreateModal = true;
  }

  createAdmin(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.superAdminService.createAdmin(this.createForm.value).subscribe({
      next: (admin) => {
        this.toastr.success(`Admin ${admin.fullName} created successfully`, 'Success');
        this.showCreateModal = false;
        this.loadAdmins();
        this.isLoading = false;
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to create admin', 'Error');
        this.isLoading = false;
      }
    });
  }

  openEditModal(admin: AdminUser): void {
    this.selectedAdmin = admin;
    this.editForm.patchValue({
      mobileNumber: admin.mobileNumber
    });
    this.showEditModal = true;
  }

  updateAdmin(): void {
    if (this.editForm.invalid || !this.selectedAdmin) {
      return;
    }

    this.isLoading = true;
    this.superAdminService.updateAdmin(this.selectedAdmin.id, this.editForm.value).subscribe({
      next: () => {
        this.toastr.success('Admin updated successfully', 'Success');
        this.showEditModal = false;
        this.selectedAdmin = null;
        this.loadAdmins();
        this.isLoading = false;
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to update admin', 'Error');
        this.isLoading = false;
      }
    });
  }

  toggleAdminStatus(admin: AdminUser): void {
    const action = admin.isActive ? 'deactivate' : 'activate';
    const confirmMessage = `Are you sure you want to ${action} ${admin.fullName}?`;
    
    if (confirm(confirmMessage)) {
      this.isLoading = true;
      const request = admin.isActive 
        ? this.superAdminService.deactivateAdmin(admin.id)
        : this.superAdminService.activateAdmin(admin.id);
      
      request.subscribe({
        next: () => {
          this.toastr.success(`Admin ${action}d successfully`, 'Success');
          this.loadAdmins();
          this.isLoading = false;
        },
        error: (error) => {
          this.toastr.error(error.error?.messageEn || `Failed to ${action} admin`, 'Error');
          this.isLoading = false;
        }
      });
    }
  }
    
  closeModals(): void {
    this.showCreateModal = false;
    this.showEditModal = false;
    this.selectedAdmin = null;
  }

  getRoleBadgeClass(role: string): string {
    return role === 'ROLE_SUPER_ADMIN' ? 'bg-danger' : 'bg-primary';
  }
}