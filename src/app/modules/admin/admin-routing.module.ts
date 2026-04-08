import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { DestinationsManageComponent } from './components/destinations-manage/destinations-manage.component';
import { ExternalApiComponent } from './components/external-api/external-api.component';
import { AdminManagementComponent } from './components/super-admin/admin-management/admin-management.component';
import { RoleGuard } from '../../core/guards/role.guard';

const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent },
  { path: 'destinations', component: DestinationsManageComponent },
  { path: 'external/fetch', component: ExternalApiComponent },
  { 
    path: 'admins', 
    component: AdminManagementComponent,
    canActivate: [RoleGuard],
    data: { roles: ['ROLE_SUPER_ADMIN'] }
  },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }