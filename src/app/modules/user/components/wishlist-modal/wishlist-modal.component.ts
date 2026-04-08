import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-wishlist-modal',
  templateUrl: './wishlist-modal.component.html',
  styleUrls: ['./wishlist-modal.component.css']
})
export class WishlistModalComponent implements OnInit {
  @Input() destinationId: number | null = null;
  @Input() destinationName: string = '';
  @Input() destinationFlag: string = '';
  @Input() isInWishlist: boolean = false;  // Check if already in wishlist
  @Output() close = new EventEmitter<void>();
  @Output() success = new EventEmitter<void>();

  wishlistForm: FormGroup;
  isSubmitting = false;
  showModal = false;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private wishlistService: WishlistService,
    private toastr: ToastrService
  ) {
    this.wishlistForm = this.fb.group({
      priority: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      notes: ['']
    });
  }

  ngOnInit(): void {}

  open(): void {
    this.showModal = true;
    
    if (!this.isInWishlist) {
      // Reset form for new wishlist item
      this.wishlistForm.reset({ priority: 3, notes: '' });
    }
  }

  closeModal(): void {
    this.showModal = false;
    this.close.emit();
  }

  onSubmit(): void {
    if (this.wishlistForm.invalid) {
      this.toastr.warning('Please select a priority between 1 and 5', 'Validation Error');
      return;
    }

    if (!this.destinationId) {
      this.toastr.error('Invalid destination', 'Error');
      return;
    }

    // Don't allow adding if already in wishlist
    if (this.isInWishlist) {
      this.toastr.warning(`${this.destinationName} is already in your wishlist!`, 'Already Added');
      this.closeModal();
      return;
    }

    this.isSubmitting = true;
    
    const request: any = {};
    if (this.wishlistForm.get('notes')?.value) {
      request.notes = this.wishlistForm.get('notes')?.value;
    }
    if (this.wishlistForm.get('priority')?.value) {
      request.priority = this.wishlistForm.get('priority')?.value;
    }

    console.log('📤 Adding to wishlist:', {
      destinationId: this.destinationId,
      ...request
    });

    this.wishlistService.addToWishlist(this.destinationId, request.notes, request.priority).subscribe({
      next: (response) => {
        console.log('✅ Added to wishlist successfully:', response);
        this.toastr.success(`${this.destinationName} added to your wishlist!`, 'Success');
        this.isSubmitting = false;
        this.showModal = false;
        this.success.emit();
      },
      error: (error) => {
        console.error('❌ Failed to add to wishlist:', error);
        this.toastr.error(error.error?.messageEn || 'Failed to add to wishlist', 'Error');
        this.isSubmitting = false;
      }
    });
  }

  getPriorityStars(priority: number): string {
    return '⭐'.repeat(priority) + '☆'.repeat(5 - priority);
  }
}