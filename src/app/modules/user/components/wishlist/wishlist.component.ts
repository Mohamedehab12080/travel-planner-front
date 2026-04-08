import { Component, OnInit } from '@angular/core';
import { WishlistService, WishlistItemVTO, WishlistStatus, WishlistOrderBy } from '../../../../core/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-wishlist',
  templateUrl: './wishlist.component.html',
  styleUrls: ['./wishlist.component.css']
})
export class WishlistComponent implements OnInit {
  wishlistItems: WishlistItemVTO[] = [];
  isLoading = false;
  editingItem: WishlistItemVTO | null = null;
  showDeleteConfirm = false;
  itemToDelete: WishlistItemVTO | null = null;
  
  // Filters
  statusFilter: WishlistStatus | '' = '';
  priorityFrom: number | null = null;
  priorityTo: number | null = null;
  searchQuery: string = '';
  currencyFilter: string = '';
  
  // Sorting - initialized as null (don't send to backend)
  orderBy: WishlistOrderBy | null = null;
  orderDir: 'ASC' | 'DESC' | null = null;
  
  // Pagination
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  Math = Math;

  constructor(
    private wishlistService: WishlistService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.isLoading = true;
    const params: any = {
      pageNum: this.currentPage - 1,
      pageSize: this.pageSize
    };
    
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.priorityFrom) params.priorityFrom = this.priorityFrom;
    if (this.priorityTo) params.priorityTo = this.priorityTo;
    if (this.searchQuery) params.destinationQuickSearch = this.searchQuery;
    if (this.currencyFilter) params.destinationCurrencyQuickSearchQuery = this.currencyFilter;
    
    // Only add sorting params if orderBy is selected (send orderDir as DESC by default)
    if (this.orderBy) {
      params.orderBy = this.orderBy;
      params.orderDir = this.orderDir || 'DESC'; // Default to DESC if not set
    }
    
    console.log('📤 Loading wishlist with params:', params);
    
    this.wishlistService.getUserWishlist(params).subscribe({
      next: (response) => {
        console.log('📥 Wishlist response:', response);
        console.log('Response._list:', response._list);
        console.log('Response.total:', response.total);
        
        this.wishlistItems = response._list || [];
        this.totalItems = response.total || 0;
        this.isLoading = false;
        
        console.log(`✅ Loaded ${this.wishlistItems.length} wishlist items out of ${this.totalItems} total`);
      },
      error: (error) => {
        console.error('❌ Error loading wishlist:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to load wishlist', 'Error');
        this.isLoading = false;
      }
    });
  }

  // Method called from dropdown menu items
  setSort(orderBy: WishlistOrderBy, orderDir: 'ASC' | 'DESC'): void {
    this.orderBy = orderBy;
    this.orderDir = orderDir;
    this.loadWishlist();
  }

  // Sorting methods
  toggleSort(field: WishlistOrderBy): void {
    if (this.orderBy === field && this.orderDir) {
      // Toggle direction if same field
      this.orderDir = this.orderDir === 'ASC' ? 'DESC' : 'ASC';
    } else {
      // New field, set both field and default direction DESC
      this.orderBy = field;
      this.orderDir = 'DESC';
    }
    this.loadWishlist();
  }

  getSortIcon(field: WishlistOrderBy): string {
    if (this.orderBy !== field) return 'bi bi-arrow-down-up';
    if (!this.orderDir) return 'bi bi-arrow-down';
    return this.orderDir === 'ASC' ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
  }

  getSortDisplayText(): string {
    if (!this.orderBy) return 'Sort by...';
    
    const sortOptions: Record<WishlistOrderBy, string> = {
      'CREATION_DATE': 'Creation Date',
      'LAST_MODIFICATION_DATE': 'Last Modified',
      'COUNTRY_NAME': 'Country Name',
      'VISITED_DATE': 'Visited Date',
      'RATE': 'Rating',
      'PRIORITY': 'Priority'
    };
    
    let directionText = '';
    if (this.orderBy === 'COUNTRY_NAME') {
      directionText = this.orderDir === 'ASC' ? '(A-Z)' : '(Z-A)';
    } else if (this.orderBy === 'PRIORITY') {
      directionText = this.orderDir === 'DESC' ? '(Highest First)' : '(Lowest First)';
    } else if (this.orderBy === 'RATE') {
      directionText = this.orderDir === 'DESC' ? '(Highest Rated)' : '(Lowest Rated)';
    } else if (this.orderBy === 'CREATION_DATE') {
      directionText = this.orderDir === 'DESC' ? '(Newest First)' : '(Oldest First)';
    } else if (this.orderBy === 'LAST_MODIFICATION_DATE') {
      directionText = this.orderDir === 'DESC' ? '(Recently Modified)' : '(Oldest Modified)';
    } else if (this.orderBy === 'VISITED_DATE') {
      directionText = this.orderDir === 'DESC' ? '(Most Recent)' : '(Oldest)';
    }
    
    return `${sortOptions[this.orderBy]} ${directionText}`;
  }

  updateWishlistItem(item: WishlistItemVTO): void {
    // Validate based on status
    if (item.status === 'VISITED') {
      if (!item.rating) {
        this.toastr.warning('Please provide a rating (1-5) for visited destinations', 'Validation Error');
        return;
      }
      if (!item.visitedDate) {
        this.toastr.warning('Please provide a visited date', 'Validation Error');
        return;
      }
    }
    
    // Validate priority range
    if (item.priority < 1 || item.priority > 5) {
      this.toastr.warning('Priority must be between 1 and 5', 'Validation Error');
      return;
    }
    
    const updateData: any = {
      status: item.status,
      priority: item.priority,
      notes: item.notes || ''
    };
    
    // Only include status-specific fields when appropriate
    if (item.status === 'VISITED') {
      updateData.rating = item.rating;
      updateData.visitedDate = item.visitedDate;
    }
    
    this.wishlistService.updateWishlistItem(item.id, updateData).subscribe({
      next: () => {
        this.toastr.success('Wishlist updated successfully!', 'Success');
        this.editingItem = null;
        this.loadWishlist();
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Update failed', 'Error');
      }
    });
  }

  removeFromWishlist(item: WishlistItemVTO): void {
    this.itemToDelete = item;
    this.showDeleteConfirm = true;
  }

  confirmDelete(): void {
    if (this.itemToDelete) {
      this.wishlistService.removeFromWishlist(this.itemToDelete.id).subscribe({
        next: () => {
          this.toastr.success(`${this.itemToDelete!.destination.countryName} removed from wishlist`, 'Success');
          this.showDeleteConfirm = false;
          this.itemToDelete = null;
          this.loadWishlist();
        },
        error: (error) => {
          this.toastr.error(error.error?.messageEn || 'Failed to remove', 'Error');
        }
      });
    }
  }

  startEditing(item: WishlistItemVTO): void {
    this.editingItem = { ...item };
  }

  cancelEditing(): void {
    this.editingItem = null;
  }

  saveEditing(): void {
    if (this.editingItem) {
      this.updateWishlistItem(this.editingItem);
    }
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadWishlist();
  }

  clearFilters(): void {
    this.statusFilter = '';
    this.priorityFrom = null;
    this.priorityTo = null;
    this.searchQuery = '';
    this.currencyFilter = '';
    this.orderBy = null;
    this.orderDir = null;
    this.currentPage = 1;
    this.loadWishlist();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadWishlist();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPriorityStars(priority: number): string {
    return '⭐'.repeat(priority) + '☆'.repeat(5 - priority);
  }

  getStatusIcon(status: string): string {
    switch(status) {
      case 'WANT_TO_VISIT': return 'bi bi-star';
      case 'PLANNING': return 'bi bi-calendar-check';
      case 'VISITED': return 'bi bi-check-circle-fill';
      default: return 'bi bi-heart';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch(status) {
      case 'WANT_TO_VISIT': return 'badge bg-warning text-dark';
      case 'PLANNING': return 'badge bg-info text-white';
      case 'VISITED': return 'badge bg-success text-white';
      default: return 'badge bg-secondary';
    }
  }

  getStatusDisplayText(status: string): string {
    switch(status) {
      case 'WANT_TO_VISIT': return 'Want to Visit';
      case 'PLANNING': return 'Planning';
      case 'VISITED': return 'Visited';
      default: return status;
    }
  }

  getRatingStars(rating?: number): string {
    if (!rating) return 'Not rated';
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  onFlagError(event: any): void {
    event.target.src = 'https://flagcdn.com/w320/un.png';
  }
}