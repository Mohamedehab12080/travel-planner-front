import { Component, OnInit, ViewChild } from '@angular/core';
import { DestinationService, OrderByAttribute, OrderDirection, DestinationListItemVTO } from '../../../../core/services/destination.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';
import { WishlistModalComponent } from '../wishlist-modal/wishlist-modal.component';

@Component({
  selector: 'app-destinations-list',
  templateUrl: './destinations-list.component.html',
  styleUrls: ['./destinations-list.component.css']
})
export class DestinationsListComponent implements OnInit {
  @ViewChild('wishlistModal') wishlistModal!: WishlistModalComponent;
  
  destinations: DestinationListItemVTO[] = [];
  isLoading = false;
  quickSearch = '';
  currencyQuickSearch = '';
  currentPage = 1;
  pageSize = 12;
  totalItems = 0;
  Math = Math;
  
  // Selected destination for modal
  selectedDestinationId: number | null = null;
  selectedDestinationName: string = '';
  selectedDestinationFlag: string = '';
  selectedDestinationInWishlist: boolean = false;
  
  // Sorting properties
  orderBy: OrderByAttribute | null = null;
  orderDir: OrderDirection | null = null;

  // Track if search has been applied
  searchApplied = false;

  constructor(
    private destinationService: DestinationService,
    private wishlistService: WishlistService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    // Load initial destinations on page load
    this.loadDestinations();
  }

  // New method: Apply search with button click
  applySearch(): void {
    console.log('🔍 Applying search with:', {
      quickSearch: this.quickSearch,
      currencyQuickSearch: this.currencyQuickSearch,
      orderBy: this.orderBy,
      orderDir: this.orderDir
    });
    this.currentPage = 1;
    this.searchApplied = true;
    this.loadDestinations();
  }

  loadDestinations(): void {
    this.isLoading = true;
    const params: any = {
      quickSearch: this.quickSearch,
      currencyQuickSearch: this.currencyQuickSearch,
      pageNum: this.currentPage - 1,
      pageSize: this.pageSize
    };
    
    // Only add sorting params if orderBy is selected
    if (this.orderBy) {
      params.orderBy = this.orderBy;
      params.orderDir = this.orderDir || 'DESC';
    }

    console.log('📤 Loading destinations with params:', params);

    this.destinationService.getApprovedDestinations(params).subscribe({
      next: (response) => {
        console.log('📥 Response received:', response);
        
        this.destinations = response._list || [];
        this.totalItems = response.total || 0;
        this.isLoading = false;
        
        console.log(`✅ Loaded ${this.destinations.length} destinations out of ${this.totalItems} total`);
      },
      error: (error) => {
        console.error('❌ Error loading destinations:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to load destinations', 'Error');
        this.isLoading = false;
      }
    });
  }

  openWishlistModal(destination: DestinationListItemVTO): void {
    this.selectedDestinationId = destination.id;
    this.selectedDestinationName = destination.countryName;
    this.selectedDestinationFlag = destination.flagUrl;
    this.selectedDestinationInWishlist = destination.inWishlist || false;
    
    if (this.wishlistModal) {
      this.wishlistModal.open();
    }
  }

  onWishlistAdded(): void {
    this.loadDestinations();
    this.toastr.success('Wishlist updated successfully!', 'Success');
  }

  onWishlistRemoved(destinationId: number): void {
    this.loadDestinations();
    this.toastr.info('Destination removed from wishlist', 'Wishlist Updated');
  }

  isInWishlist(destination: DestinationListItemVTO): boolean {
    return destination.inWishlist === true;
  }

  // Called when pressing Enter in search field
  onSearch(): void {
    this.applySearch();
  }

  // Called when pressing Enter in currency filter field
  onCurrencyFilter(): void {
    this.applySearch();
  }

  clearFilters(): void {
    console.log('🧹 Clearing all filters');
    this.quickSearch = '';
    this.currencyQuickSearch = '';
    this.orderBy = null;
    this.orderDir = null;
    this.currentPage = 1;
    this.searchApplied = false;
    this.loadDestinations();
  }

  setSort(orderBy: OrderByAttribute, orderDir: OrderDirection): void {
    this.orderBy = orderBy;
    this.orderDir = orderDir;
    this.applySearch();
  }

  toggleSort(field: OrderByAttribute): void {
    if (this.orderBy === field && this.orderDir) {
      this.orderDir = this.orderDir === 'ASC' ? 'DESC' : 'ASC';
    } else {
      this.orderBy = field;
      this.orderDir = 'DESC';
    }
    this.applySearch();
  }

  getSortDisplayText(): string {
    if (!this.orderBy) return 'Sort by...';
    
    const sortNames: Record<OrderByAttribute, string> = {
      'CREATION_DATE': 'Creation Date',
      'LAST_MODIFICATION_DATE': 'Last Modified',
      'COUNTRY_NAME': 'Country Name'
    };
    
    let directionText = '';
    if (this.orderBy === 'COUNTRY_NAME') {
      directionText = this.orderDir === 'ASC' ? '(A-Z)' : '(Z-A)';
    } else if (this.orderBy === 'CREATION_DATE') {
      directionText = this.orderDir === 'DESC' ? '(Newest First)' : '(Oldest First)';
    } else {
      directionText = this.orderDir === 'DESC' ? '(Recently Modified)' : '(Oldest Modified)';
    }
    
    return `${sortNames[this.orderBy]} ${directionText}`;
  }

  getSortIcon(field: OrderByAttribute): string {
    if (this.orderBy !== field) return 'bi bi-arrow-down-up';
    if (!this.orderDir) return 'bi bi-arrow-down';
    return this.orderDir === 'ASC' ? 'bi bi-arrow-up' : 'bi bi-arrow-down';
  }

  onPageChange(page: number): void {
    console.log('📄 Page changed to:', page);
    this.currentPage = page;
    this.loadDestinations();
    window.scrollTo({ top: 0, behavior: 'smooth' });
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