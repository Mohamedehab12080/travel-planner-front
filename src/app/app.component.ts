import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, Event } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'travel-destination-planner';
  showHeader = false;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.router.events.pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      // Check if current route is auth page
      const isAuthPage = event.url.includes('/auth');
      const isLoggedIn = this.authService.isLoggedIn();
      
      // Show header only when logged in AND not on auth pages
      this.showHeader = isLoggedIn && !isAuthPage;
      
      console.log('Route changed:', event.url);
      console.log('Is Auth Page:', isAuthPage);
      console.log('Is Logged In:', isLoggedIn);
      console.log('Show Header:', this.showHeader);
    });
  }
}