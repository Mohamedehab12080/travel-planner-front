import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DestinationService, DestinationVTO } from '../../../../core/services/destination.service';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-destination-detail',
  templateUrl: './destination-detail.component.html',
  styleUrls: ['./destination-detail.component.css']
})
export class DestinationDetailComponent implements OnInit {
  destination: DestinationVTO | null = null;
  isLoading = true;
  isInWishlist = false;
  wishlistNotes = '';
  wishlistPriority = 3;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private destinationService: DestinationService,
    private wishlistService: WishlistService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadDestination(Number(id));
    }
  }

  loadDestination(id: number): void {
    this.isLoading = true;
    console.log('📤 Loading destination details for ID:', id);
    
    this.destinationService.getDestinationById(id).subscribe({
      next: (destination) => {
        console.log('📥 Destination details received:', destination);
        this.destination = destination;
        this.isInWishlist = destination.inWishlist;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading destination:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to load destination', 'Error');
        this.router.navigate(['/user/destinations']);
        this.isLoading = false;
      }
    });
  }

  addToWishlist(): void {
    if (!this.destination) return;
    
    console.log('❤️ Adding to wishlist:', {
      destinationId: this.destination.id,
      notes: this.wishlistNotes,
      priority: this.wishlistPriority
    });
    
    this.wishlistService.addToWishlist(
      this.destination.id, 
      this.wishlistNotes, 
      this.wishlistPriority
    ).subscribe({
      next: (response) => {
        console.log('✅ Added to wishlist successfully:', response);
        this.toastr.success(`${this.destination!.countryName} added to your wishlist!`, 'Success');
        this.isInWishlist = true;
        // Reset form
        this.wishlistNotes = '';
        this.wishlistPriority = 3;
      },
      error: (error) => {
        console.error('❌ Failed to add to wishlist:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to add to wishlist', 'Error');
      }
    });
  }

  removeFromWishlist(): void {
    if (!this.destination) return;
    
    // You'll need to get the wishlist item ID first
    // This is a placeholder - you may need to fetch the wishlist item ID
    this.toastr.info('Remove functionality coming soon', 'Info');
  }

  goBack(): void {
    this.router.navigate(['/user/destinations']);
  }

  formatPopulation(population: number): string {
    if (!population) return 'N/A';
    if (population >= 1000000000) return (population / 1000000000).toFixed(1) + ' Billion';
    if (population >= 1000000) return (population / 1000000).toFixed(1) + ' Million';
    if (population >= 1000) return (population / 1000).toFixed(1) + ' Thousand';
    return population.toString();
  }

  onFlagError(event: any): void {
    event.target.src = 'https://flagcdn.com/w320/un.png';
  }

  getPriorityStars(priority: number): string {
    return '⭐'.repeat(priority) + '☆'.repeat(5 - priority);
  }
}