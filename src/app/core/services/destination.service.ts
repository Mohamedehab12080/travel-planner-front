import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

// Destination DTO for create/update operations
export interface DestinationDTO {
  countryCode: string;
  countryName: string;
  capital?: string;
  region?: string;
  subregion?: string;
  population?: number;
  currencyName?: string;
  currencyCode?: string;
  flagUrl?: string;
  languages?: string;
  timezones?: string;
}

// Destination VTO for user detail view (matches your backend exactly)
export interface DestinationVTO {
  id: number;
  countryCode: string;
  countryName: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  currencyName: string;
  currencyCode: string;
  flagUrl: string;
  languages: string;
  timezones: string;
  status: string;
  createdOn: string;
  inWishlist: boolean;
  note:string;
}

// Destination List Item VTO for list view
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
  inWishlist: boolean;
}

// Result set for list view
export interface DestinationResultSet {
  _list: DestinationListItemVTO[];
  total: number;
}

// Admin Destination VTO
export interface AdminDestinationVTO {
  id: number;
  countryCode: string;
  countryName: string;
  capital: string;
  region: string;
  status: string;
  rejectionReason?: string;
  createdBy: {
    id: number;
    fullName: string;
  };
  createdOn: string;
  lastModifiedBy: {
    id: number;
    fullName: string;
  };
  lastModifiedOn: string;
  note:string;
}

// Order by attributes matching backend enum
export type OrderByAttribute = 'CREATION_DATE' | 'LAST_MODIFICATION_DATE' | 'COUNTRY_NAME';
export type OrderDirection = 'ASC' | 'DESC';

export interface CountrySuggestion {
  name: string;
  code: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  currencyName: string;
  currencyCode: string;
  flagUrl: string;
  languages: string;
  timezones: string;
  alreadyExists: boolean;
}

@Injectable({ providedIn: 'root' })
export class DestinationService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // ==================== USER ENDPOINTS ====================
  
  getApprovedDestinations(params: {
    quickSearch?: string;
    currencyQuickSearch?: string;
    createdOnFrom?: string;
    createdOnTo?: string;
    createdByIds?: number[];
    orderBy?: OrderByAttribute;
    orderDir?: OrderDirection;
    pageNum?: number;
    pageSize?: number;
  }): Observable<DestinationResultSet> {
    let httpParams = new HttpParams();
    
    if (params.quickSearch) httpParams = httpParams.set('quickSearch', params.quickSearch);
    if (params.currencyQuickSearch) httpParams = httpParams.set('currencyQuickSearch', params.currencyQuickSearch);
    if (params.createdOnFrom) httpParams = httpParams.set('createdOnFrom', params.createdOnFrom);
    if (params.createdOnTo) httpParams = httpParams.set('createdOnTo', params.createdOnTo);
    if (params.createdByIds && params.createdByIds.length) {
      params.createdByIds.forEach((id: number) => {
        httpParams = httpParams.append('createdByIds', id.toString());
      });
    }
    if (params.orderBy) httpParams = httpParams.set('orderBy', params.orderBy);
    if (params.orderDir) httpParams = httpParams.set('orderDir', params.orderDir);
    
    httpParams = httpParams.set('pageNum', (params.pageNum || 0).toString());
    httpParams = httpParams.set('pageSize', (params.pageSize || 20).toString());
    
    return this.http.get<DestinationResultSet>(`${this.apiUrl}/users/destinations`, { params: httpParams });
  }

  // Returns DestinationVTO for single destination (matches backend)
  getDestinationById(id: number): Observable<DestinationVTO> {
    return this.http.get<DestinationVTO>(`${this.apiUrl}/users/destinations/${id}`);
  }

  // ==================== ADMIN ENDPOINTS ====================
  
// Update the getAllDestinations method to properly handle parameters
getAllDestinations(params: any): Observable<any> {
  let httpParams = new HttpParams();
  
  // Map parameters to match backend expectations
  if (params.quickSearchQuery) httpParams = httpParams.set('quickSearchQuery', params.quickSearchQuery);
  if (params.status) httpParams = httpParams.set('status', params.status);
  if (params.createdOnFrom) httpParams = httpParams.set('createdOnFrom', params.createdOnFrom);
  if (params.createdOnTo) httpParams = httpParams.set('createdOnTo', params.createdOnTo);
  if (params.currencyQuickSearch) httpParams = httpParams.set('currencyQuickSearch', params.currencyQuickSearch);
  if (params.createdByIds && params.createdByIds.length) {
    params.createdByIds.forEach((id: number) => {
      httpParams = httpParams.append('createdByIds', id.toString());
    });
  }
  if (params.orderBy) httpParams = httpParams.set('orderBy', params.orderBy);
  if (params.orderDir) httpParams = httpParams.set('orderDir', params.orderDir);
  
  // Pagination
  httpParams = httpParams.set('pageNum', (params.pageNum || 0).toString());
  httpParams = httpParams.set('pageSize', (params.pageSize || 20).toString());
  
  console.log('📡 Admin API Call - URL:', `${this.apiUrl}/admin/destinations`);
  console.log('📡 Admin API Call - Params:', httpParams.toString());
  
  return this.http.get(`${this.apiUrl}/admin/destinations`, { params: httpParams });
}
  getAdminDestinationById(id: number): Observable<AdminDestinationVTO> {
    return this.http.get<AdminDestinationVTO>(`${this.apiUrl}/admin/destinations/admin-view/${id}`);
  }

  createDestination(destination: DestinationDTO): Observable<DestinationVTO> {
    return this.http.post<DestinationVTO>(`${this.apiUrl}/admin/destinations`, destination);
  }

  updateDestination(id: number, destination: DestinationDTO): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/destinations/${id}`, destination);
  }

  deleteDestination(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/admin/destinations/${id}`);
  }

  approveDestination(id: number, notes?: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/admin/destinations/${id}/approve`, { notes });
  }

  rejectDestination(id: number, notes?: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/admin/destinations/${id}/reject`, { notes });
  }

  bulkCreateDestinations(destinations: DestinationDTO[], autoApprove: boolean): Observable<DestinationVTO[]> {
    return this.http.post<DestinationVTO[]>(`${this.apiUrl}/admin/destinations/bulk`, {
      destinations,
      autoApprove
    });
  }

  getDestinationSummary(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/destinations/summary`);
  }

  // ==================== EXTERNAL API ENDPOINTS ====================
  
  fetchCountries(region?: string, search?: string): Observable<CountrySuggestion[]> {
    let params = new HttpParams();
    if (region) params = params.set('region', region);
    if (search) params = params.set('search', search);
    return this.http.get<CountrySuggestion[]>(`${this.apiUrl}/admin/external/countries`, { params });
  }

  getRegions(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/admin/external/regions`);
  }

  getCountryByCode(code: string): Observable<CountrySuggestion> {
    return this.http.get<CountrySuggestion>(`${this.apiUrl}/admin/external/country`, { params: { code } });
  }
}