import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { BrandingService } from './branding.service';
import { SiteConfigService } from './site-config.service';
import { environment } from '../../../environments/environment';

describe('Storefront identity in saved site settings', () => {
  let studio: boolean;
  let http: HttpTestingController;

  beforeEach(() => {
    studio = true;
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BrandingService, useValue: { isNoli: () => false, isNana: () => studio } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('shows the new identity when the server has no company settings', () => {
    const service = TestBed.inject(SiteConfigService);
    expect(service.siteConfig().companyName).toBe('Kreativni svijet');
    http.expectOne(environment.baseUrl + 'sitesettings').flush([]);
    expect(service.siteConfig().companyName).toBe('Kreativni svijet');
    expect(service.loaded()).toBeTrue();
  });

  it('updates legacy brand copy while preserving contact information', () => {
    const service = TestBed.inject(SiteConfigService);
    http.expectOne(environment.baseUrl + 'sitesettings').flush([
      { id: 1, key: 'CompanyName', value: 'Nana' },
      { id: 2, key: 'HeroTitle', value: 'Nana za tvoj dom' },
      { id: 3, key: 'CompanyDescription', value: 'NANA studio' },
      { id: 4, key: 'ContactEmail', value: 'nana@example.test' },
    ]);
    expect(service.siteConfig().companyName).toBe('Kreativni svijet');
    expect(service.siteConfig().heroTitle).toBe('Kreativni svijet za tvoj dom');
    expect(service.siteConfig().companyDescription).toBe('Kreativni svijet studio');
    expect(service.siteConfig().contactEmail).toBe('nana@example.test');
  });

  it('preserves company names in other storefront appearances', () => {
    studio = false;
    const service = TestBed.inject(SiteConfigService);
    http.expectOne(environment.baseUrl + 'sitesettings').flush([
      { id: 1, key: 'CompanyName', value: 'Nana' },
    ]);
    expect(service.siteConfig().companyName).toBe('Nana');
  });
});
