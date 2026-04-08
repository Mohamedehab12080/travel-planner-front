import { Component } from '@angular/core';
import { DestinationService, CountrySuggestion } from '../../../../core/services/destination.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-external-api',
  templateUrl: './external-api.component.html',
  styleUrls: ['./external-api.component.css']
})
export class ExternalApiComponent {
  countries: CountrySuggestion[] = [];
  searchTerm = '';
  selectedRegion = '';
  regions: string[] = [];
  isLoading = false;
  selectedCountries: CountrySuggestion[] = [];
  autoApprove = false;

  constructor(
    private destinationService: DestinationService,
    private toastr: ToastrService
  ) {
    this.loadRegions();
  }

  loadRegions(): void {
    this.destinationService.getRegions().subscribe({
      next: (regions) => {
        this.regions = regions;
      },
      error: (error) => {
        console.error('Failed to load regions', error);
        this.toastr.error('Failed to load regions', 'Error');
      }
    });
  }

  fetchCountries(): void {
    this.isLoading = true;
    this.destinationService.fetchCountries(this.selectedRegion, this.searchTerm).subscribe({
      next: (countries) => {
        this.countries = countries;
        this.isLoading = false;
        if (countries.length === 0) {
          this.toastr.info('No countries found matching your criteria', 'Info');
        }
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to fetch countries', 'Error');
        this.isLoading = false;
      }
    });
  }

  toggleCountrySelection(country: CountrySuggestion): void {
    if (this.isSelected(country)) {
      this.selectedCountries = this.selectedCountries.filter(c => c.code !== country.code);
    } else {
      this.selectedCountries.push(country);
    }
  }

  isSelected(country: CountrySuggestion): boolean {
    return this.selectedCountries.some(c => c.code === country.code);
  }

  isAlreadyAdded(country: CountrySuggestion): boolean {
    return country.alreadyExists === true;
  }

  addSelectedCountries(): void {
    if (this.selectedCountries.length === 0) {
      this.toastr.warning('Please select at least one country', 'Warning');
      return;
    }

    const destinations = this.selectedCountries.map(country => ({
      countryCode: country.code,
      countryName: country.name,
      capital: country.capital,
      region: country.region,
      subregion: country.subregion,
      population: country.population,
      currencyName: country.currencyName,
      currencyCode: country.currencyCode,
      flagUrl: country.flagUrl,
      languages: country.languages,
      timezones: country.timezones
    }));

    this.destinationService.bulkCreateDestinations(destinations, this.autoApprove).subscribe({
      next: (created) => {
        this.toastr.success(`${created.length} destinations added successfully`, 'Success');
        this.selectedCountries = [];
        this.fetchCountries();
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to add destinations', 'Error');
      }
    });
  }

  addSingleCountry(country: CountrySuggestion): void {
    if (this.isAlreadyAdded(country)) {
      this.toastr.warning(`${country.name} already exists in database`, 'Warning');
      return;
    }

    const destination = {
      countryCode: country.code,
      countryName: country.name,
      capital: country.capital,
      region: country.region,
      subregion: country.subregion,
      population: country.population,
      currencyName: country.currencyName,
      currencyCode: country.currencyCode,
      flagUrl: country.flagUrl,
      languages: country.languages,
      timezones: country.timezones
    };

    this.destinationService.createDestination(destination).subscribe({
      next: () => {
        this.toastr.success(`${country.name} added successfully`, 'Success');
        this.fetchCountries();
      },
      error: (error) => {
        this.toastr.error(error.error?.messageEn || 'Failed to add destination', 'Error');
      }
    });
  }

  clearSelection(): void {
    this.selectedCountries = [];
  }

  resetFilters(): void {
    this.selectedRegion = '';
    this.searchTerm = '';
    this.countries = [];
  }

  onFlagError(event: any): void {
    event.target.src = 'https://flagcdn.com/w320/un.png';
  }
}