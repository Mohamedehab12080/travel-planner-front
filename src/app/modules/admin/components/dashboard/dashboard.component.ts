import { Component, OnInit } from '@angular/core';
import { DestinationService } from '../../../../core/services/destination.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  summary = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };
  
  recentDestinations: any[] = [];
  isLoading = true;
  currentUser: any;
  Math = Math;
  selectedDestination: any = null;

  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  constructor(
    private destinationService: DestinationService,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      console.log('📊 Dashboard - Current user:', user);
    });
    
    const token = this.authService.getToken();
    console.log('📊 Dashboard - Token exists:', !!token);
    
    this.loadSummary();
    this.loadRecentDestinations();
  }

  loadSummary(): void {
    console.log('📊 Dashboard - Loading summary...');
    this.destinationService.getDestinationSummary().subscribe({
      next: (data) => {
        console.log('📊 Dashboard - Summary loaded:', data);
        this.summary = data;
      },
      error: (error) => {
        console.error('📊 Dashboard - Failed to load summary', error);
        if (error.status === 401) {
          this.toastr.error('Please login again', 'Authentication Error');
        } else {
          this.toastr.error('Failed to load dashboard statistics', 'Error');
        }
      }
    });
  }

  loadRecentDestinations(): void {
    this.isLoading = true;
    const params: any = {
      pageNum: this.currentPage - 1,
      pageSize: this.pageSize
    };
    
    console.log('📊 Dashboard - Loading recent destinations with params:', params);
    
    this.destinationService.getAllDestinations(params).subscribe({
      next: (response) => {
        console.log('📊 Dashboard - Response:', response);
        this.recentDestinations = response._list || response.get_list || [];
        this.totalItems = response.total || 0;
        this.isLoading = false;
        console.log(`📊 Dashboard - Loaded ${this.recentDestinations.length} destinations`);
      },
      error: (error) => {
        console.error('📊 Dashboard - Failed to load recent destinations', error);
        this.toastr.error('Failed to load recent destinations', 'Error');
        this.isLoading = false;
      }
    });
  }

  viewDetails(destination: any): void {
    this.selectedDestination = destination;
  }

  closeModal(): void {
    this.selectedDestination = null;
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadRecentDestinations();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStatusClass(status: string): string {
    switch(status) {
      case 'APPROVED': return 'status-approved';
      case 'PENDING': return 'status-pending';
      case 'REJECTED': return 'status-rejected';
      default: return '';
    }
  }

  getStatusIcon(status: string): string {
    switch(status) {
      case 'APPROVED': return 'bi bi-check-circle-fill';
      case 'PENDING': return 'bi bi-clock-fill';
      case 'REJECTED': return 'bi bi-x-circle-fill';
      default: return 'bi bi-question-circle-fill';
    }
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