import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { UserRoutingModule } from './user-routing.module';
import { DestinationsListComponent } from './components/destinations-list/destinations-list.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { DestinationDetailComponent } from './components/destination-detail/destination-detail.component';
import { WishlistModalComponent } from './components/wishlist-modal/wishlist-modal.component';
import { SharedModule } from '../../shared/shared.module';

@NgModule({
  declarations: [
    DestinationsListComponent,
    WishlistComponent,
    DestinationDetailComponent,
    WishlistModalComponent  // Add this
  ],
  imports: [
    SharedModule,
    RouterModule,
    UserRoutingModule
  ]
})
export class UserModule { }