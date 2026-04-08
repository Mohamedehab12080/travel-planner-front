import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DestinationsListComponent } from './components/destinations-list/destinations-list.component';
import { WishlistComponent } from './components/wishlist/wishlist.component';
import { DestinationDetailComponent } from './components/destination-detail/destination-detail.component';

const routes: Routes = [
  { path: 'destinations', component: DestinationsListComponent },
  { path: 'destinations/:id', component: DestinationDetailComponent },
  { path: 'wishlist', component: WishlistComponent },
  { path: '', redirectTo: 'destinations', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UserRoutingModule { }