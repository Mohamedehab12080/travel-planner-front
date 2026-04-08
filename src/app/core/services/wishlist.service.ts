import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// DestinationListItemVTO matches your backend exactly
export interface DestinationListItemVTO {
  id: number;
  countryCode: string;
  countryName: string;
  capital: string;
  region: string;
  population: number;
  flagUrl: string;
  currencyName: string;
  currencyCode: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdBy: {
    id: number;
    fullName: string;
  };
  lastModifiedBy: {
    id: number;
    fullName: string;
  };
  createdOn: string;
  lastModifiedOn: string;
}

// LightUserVTO matches your backend
export interface LightUserVTO {
  id: number;
  fullName: string;
  imageUrl?: string;
}

// WishlistItemVTO matches your updated backend - now contains full DestinationListItemVTO
export interface WishlistItemVTO {
  id: number;
  destination: DestinationListItemVTO;  // Changed from LookupVTO to DestinationListItemVTO
  user: LightUserVTO;
  status: 'WANT_TO_VISIT' | 'PLANNING' | 'VISITED';
  priority: number;
  notes: string;
  rating?: number;
  visitedDate?: string;
}

// WishlistResultSet matches your backend
export interface WishlistResultSet {
  _list: WishlistItemVTO[];
  total: number;
}

export type WishlistStatus = 'WANT_TO_VISIT' | 'PLANNING' | 'VISITED';
export type OrderDirection = 'ASC' | 'DESC';

// Order by attributes matching backend enum
export type WishlistOrderBy = 
  | 'CREATION_DATE' 
  | 'LAST_MODIFICATION_DATE' 
  | 'COUNTRY_NAME' 
  | 'VISITED_DATE' 
  | 'RATE' 
  | 'PRIORITY';

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Get user wishlist with filters and pagination
  getUserWishlist(params: {
    userId?: number;
    destinationsIds?: number[];
    priorityFrom?: number;
    priorityTo?: number;
    rateFrom?: number;
    rateTo?: number;
    destinationQuickSearch?: string;
    status?: WishlistStatus;
    destinationCurrencyQuickSearchQuery?: string;
    visitedDateFrom?: string;
    visitedDateTo?: string;
    createdOnFrom?: string;
    createdOnTo?: string;
    orderBy?: WishlistOrderBy;
    orderDir?: OrderDirection;
    pageNum?: number;
    pageSize?: number;
  }): Observable<WishlistResultSet> {
    let httpParams = new HttpParams();
    
    if (params.userId) httpParams = httpParams.set('userId', params.userId.toString());
    if (params.destinationsIds && params.destinationsIds.length) {
      params.destinationsIds.forEach(id => {
        httpParams = httpParams.append('destinationsIds', id.toString());
      });
    }
    if (params.priorityFrom) httpParams = httpParams.set('priorityFrom', params.priorityFrom.toString());
    if (params.priorityTo) httpParams = httpParams.set('priorityTo', params.priorityTo.toString());
    if (params.rateFrom) httpParams = httpParams.set('rateFrom', params.rateFrom.toString());
    if (params.rateTo) httpParams = httpParams.set('rateTo', params.rateTo.toString());
    if (params.destinationQuickSearch) httpParams = httpParams.set('destinationQuickSearch', params.destinationQuickSearch);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.destinationCurrencyQuickSearchQuery) httpParams = httpParams.set('destinationCurrencyQuickSearchQuery', params.destinationCurrencyQuickSearchQuery);
    if (params.visitedDateFrom) httpParams = httpParams.set('visitedDateFrom', params.visitedDateFrom);
    if (params.visitedDateTo) httpParams = httpParams.set('visitedDateTo', params.visitedDateTo);
    if (params.createdOnFrom) httpParams = httpParams.set('createdOnFrom', params.createdOnFrom);
    if (params.createdOnTo) httpParams = httpParams.set('createdOnTo', params.createdOnTo);
    if (params.orderBy) httpParams = httpParams.set('orderBy', params.orderBy);
    if (params.orderDir) httpParams = httpParams.set('orderDir', params.orderDir);
    
    httpParams = httpParams.set('pageNum', (params.pageNum || 0).toString());
    httpParams = httpParams.set('pageSize', (params.pageSize || 20).toString());
    
    console.log('📤 Wishlist API Request:', {
      url: `${this.apiUrl}/wishlist`,
      params: httpParams.toString()
    });
    
    return this.http.get<WishlistResultSet>(`${this.apiUrl}/wishlist`, { params: httpParams });
  }

  // Add to wishlist - matches backend WishlistDTO
  addToWishlist(destinationId: number, notes?: string, priority?: number): Observable<{ id: number }> {
    const body: any = {};
    if (notes) body.notes = notes;
    if (priority) body.priority = priority;
    return this.http.post<{ id: number }>(`${this.apiUrl}/wishlist/${destinationId}`, body);
  }

  // Update wishlist item - matches backend UpdateWishlistDTO
  updateWishlistItem(wishlistId: number, data: {
    status?: WishlistStatus;
    notes?: string;
    priority?: number;
    visitedDate?: string;
    rating?: number;
    review?: string;
  }): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/wishlist/${wishlistId}`, data);
  }

  // Remove from wishlist
  removeFromWishlist(wishlistId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/wishlist/${wishlistId}`);
  }
}