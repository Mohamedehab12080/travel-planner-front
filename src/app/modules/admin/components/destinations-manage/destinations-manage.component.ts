import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DestinationService, DestinationDTO } from '../../../../core/services/destination.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-destinations-manage',
  templateUrl: './destinations-manage.component.html',
  styleUrls: ['./destinations-manage.component.css']
})
export class DestinationsManageComponent implements OnInit {
  destinations: any[] = [];
  isLoading = false;
  searchQuery = '';
  statusFilter = '';
  currencyFilter = '';
  
  // Date filters
  createdOnFrom: string = '';
  createdOnTo: string = '';
  
  Math = Math;

  // Pagination properties
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;

  // Modal properties
  selectedDestination: any = null;
  showRejectModal = false;
  rejectNotes = '';
  destinationToReject: any = null;
  
  // Edit Modal properties
  showEditModal = false;
  destinationToEdit: any = null;
  editForm: FormGroup;
  isSubmitting = false;

  // Sorting properties
  sortField: string = '';
  sortDirection: string = '';

  constructor(
    private destinationService: DestinationService,
    private toastr: ToastrService,
    private fb: FormBuilder
  ) {
    this.editForm = this.fb.group({
      countryCode: ['', [Validators.required, Validators.pattern('^[A-Z]{2,3}$')]],
      countryName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
      capital: [''],
      region: [''],
      subregion: [''],
      population: [''],
      currencyName: [''],
      currencyCode: [''],
      flagUrl: [''],
      languages: [''],
      timezones: ['']
    });
  }

  ngOnInit(): void {
    this.loadDestinations();
  }

  loadDestinations(): void {
    this.isLoading = true;
    const params: any = {
      pageNum: this.currentPage - 1,
      pageSize: this.pageSize
    };
    
    // Add all filters
    if (this.searchQuery) params.quickSearchQuery = this.searchQuery;
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.currencyFilter) params.currencyQuickSearch = this.currencyFilter;
    if (this.createdOnFrom) params.createdOnFrom = this.createdOnFrom;
    if (this.createdOnTo) params.createdOnTo = this.createdOnTo;
    if (this.sortField) params.orderBy = this.sortField;
    if (this.sortDirection) params.orderDir = this.sortDirection;

    console.log('📡 Loading destinations with params:', params);

    this.destinationService.getAllDestinations(params).subscribe({
      next: (response) => {
        console.log('📥 Response received:', response);
        this.destinations = response._list || response.get_list || [];
        this.totalItems = response.total || 0;
        this.isLoading = false;
        console.log(`✅ Loaded ${this.destinations.length} destinations`);
      },
      error: (error) => {
        console.error('❌ Error loading destinations:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to load destinations', 'Error');
        this.isLoading = false;
      }
    });
  }

  // Filter methods
  onSearch(): void {
    this.currentPage = 1;
    this.loadDestinations();
  }

  onStatusFilter(): void {
    this.currentPage = 1;
    this.loadDestinations();
  }

  onCurrencyFilter(): void {
    this.currentPage = 1;
    this.loadDestinations();
  }

  onDateFromChange(): void {
    this.currentPage = 1;
    this.loadDestinations();
  }

  onDateToChange(): void {
    this.currentPage = 1;
    this.loadDestinations();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.statusFilter = '';
    this.currencyFilter = '';
    this.createdOnFrom = '';
    this.createdOnTo = '';
    this.sortField = '';
    this.sortDirection = '';
    this.currentPage = 1;
    this.loadDestinations();
  }

  // Sorting
  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'ASC' ? 'DESC' : 'ASC';
    } else {
      this.sortField = field;
      this.sortDirection = 'DESC';
    }
    this.loadDestinations();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'bi bi-arrow-down-up';
    return this.sortDirection === 'ASC' ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
  }

  // Approve destination
  approveDestination(destination: any): void {
    const actionText = destination.status === 'REJECTED' ? 'approve this rejected destination' : 'approve';
    if (confirm(`Are you sure you want to ${actionText} "${destination.countryName}"?`)) {
      this.destinationService.approveDestination(destination.id).subscribe({
        next: () => {
          this.toastr.success(`${destination.countryName} has been approved successfully!`, 'Success');
          this.loadDestinations();
        },
        error: (error) => {
          const errorMsg = error.error?.messageEn || error.error?.message || 'Failed to approve destination';
          this.toastr.error(errorMsg, 'Error');
        }
      });
    }
  }

  // Reject destination
  openRejectModal(destination: any): void {
    this.destinationToReject = destination;
    this.rejectNotes = '';
    this.showRejectModal = true;
  }

  confirmReject(): void {
    if (this.destinationToReject) {
      this.destinationService.rejectDestination(this.destinationToReject.id, this.rejectNotes).subscribe({
        next: () => {
          this.toastr.success(`${this.destinationToReject.countryName} has been rejected`, 'Success');
          this.closeModal();
          this.loadDestinations();
        },
        error: (error) => {
          const errorMsg = error.error?.messageEn || error.error?.message || 'Failed to reject destination';
          this.toastr.error(errorMsg, 'Error');
        }
      });
    }
  }

  // Edit destination
  openEditModal(destination: any): void {
    this.destinationToEdit = destination;
    this.editForm.patchValue({
      countryCode: destination.countryCode,
      countryName: destination.countryName,
      capital: destination.capital || '',
      region: destination.region || '',
      subregion: destination.subregion || '',
      population: destination.population || '',
      currencyName: destination.currencyName || '',
      currencyCode: destination.currencyCode || '',
      flagUrl: destination.flagUrl || '',
      languages: destination.languages || '',
      timezones: destination.timezones || ''
    });
    this.showEditModal = true;
  }

  saveEdit(): void {
    if (this.editForm.invalid) {
      this.toastr.warning('Please fix the form errors', 'Validation Error');
      return;
    }

    this.isSubmitting = true;
    const updateData: DestinationDTO = this.editForm.value;
    
    this.destinationService.updateDestination(this.destinationToEdit.id, updateData).subscribe({
      next: () => {
        this.toastr.success(`${this.destinationToEdit.countryName} has been updated successfully!`, 'Success');
        this.showEditModal = false;
        this.destinationToEdit = null;
        this.loadDestinations();
        this.isSubmitting = false;
      },
      error: (error) => {
        const errorMsg = error.error?.messageEn || error.error?.message || 'Failed to update destination';
        this.toastr.error(errorMsg, 'Error');
        this.isSubmitting = false;
      }
    });
  }

  // View details
  viewDetails(destination: any): void {
    // Show loading state
    this.selectedDestination = { ...destination, isLoading: true };
    
    console.log('Fetching details for destination ID:', destination.id);
    
    this.destinationService.getAdminDestinationById(destination.id).subscribe({
      next: (fullDestination) => {
        console.log('Full destination details received:', fullDestination);
        console.log('Note value:', fullDestination.note);
        
        // Merge the full details with existing data
        this.selectedDestination = { 
          ...destination, 
          ...fullDestination, 
          isLoading: false 
        };
      },
      error: (error) => {
        console.error('Failed to fetch full destination details:', error);
        this.selectedDestination = { ...destination, isLoading: false };
        this.toastr.warning('Could not load full details, some information may be missing', 'Warning');
      }
    });
  }

  closeModal(): void {
    this.selectedDestination = null;
    this.showRejectModal = false;
    this.destinationToReject = null;
    this.showEditModal = false;
    this.destinationToEdit = null;
    this.isSubmitting = false;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadDestinations();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Helper methods
  getPendingCount(): number {
    return this.destinations.filter(d => d.status === 'PENDING').length;
  }

  getApprovedCount(): number {
    return this.destinations.filter(d => d.status === 'APPROVED').length;
  }

  getRejectedCount(): number {
    return this.destinations.filter(d => d.status === 'REJECTED').length;
  }

  getPageNumbers(): number[] {
    const totalPages = Math.ceil(this.totalItems / this.pageSize);
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'APPROVED': return 'badge bg-success';
      case 'PENDING': return 'badge bg-warning text-dark';
      case 'REJECTED': return 'badge bg-danger';
      default: return 'badge bg-secondary';
    }
  }

  showApproveButton(status: string): boolean {
    return status === 'PENDING' || status === 'REJECTED';
  }

  showRejectButton(status: string): boolean {
    return status === 'PENDING' || status === 'APPROVED';
  }

  formatPopulation(population: number): string {
    if (!population) return 'N/A';
    if (population >= 1000000000) return (population / 1000000000).toFixed(1) + 'B';
    if (population >= 1000000) return (population / 1000000).toFixed(1) + 'M';
    if (population >= 1000) return (population / 1000).toFixed(1) + 'K';
    return population.toString();
  }

  onFlagError(event: any): void {
    event.target.src = 'https://flagcdn.com/w320/un.png';
  }
} 