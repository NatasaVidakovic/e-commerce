import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { CurrencyService } from '../../../core/services/currency.service';
import { NanaShopFiltersComponent } from './nana-shop-filters.component';

describe('NanaShopFiltersComponent', () => {
  const params = { type: 'Vaze,Lampe', maxPrice: '120', search: 'val' };
  let router: jasmine.SpyObj<Router>;
  let component: NanaShopFiltersComponent;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({ providers: [
      { provide: Router, useValue: router },
      { provide: ActivatedRoute, useValue: { queryParams: of(params), snapshot: { queryParams: params } } },
      { provide: TranslateService, useValue: { instant: (key: string) => ({ 'NANA.TO': 'do', 'NANA.FROM': 'od' }[key] ?? key) } },
      { provide: CurrencyService, useValue: { formatCurrency: (value: number) => `${value} KM` } },
    ] });
    component = TestBed.runInInjectionContext(() => new NanaShopFiltersComponent());
  });

  it('shows each active type and the price as removable chips (the query stays in the search field)', () => {
    expect(component.chips().map(chip => chip.label)).toEqual(['Vaze', 'Lampe', 'do 120 KM']);
  });

  it('searches while typing after a short pause and replaces the URL', () => {
    jasmine.clock().install();
    try {
      component.onSearchInput('v');
      component.onSearchInput('vaza ');
      jasmine.clock().tick(260);
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate.calls.mostRecent().args[1]).toEqual(jasmine.objectContaining({
        queryParams: { search: 'vaza', page: null }, replaceUrl: true,
      }));
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('removes one type and keeps the others, resetting the page', () => {
    component.remove(component.chips()[1]);
    expect(router.navigate).toHaveBeenCalledWith([], jasmine.objectContaining({
      queryParams: { type: 'Vaze', page: null },
      queryParamsHandling: 'merge',
    }));
  });

  it('toggles a category on and clears everything at once', () => {
    component.toggleType('Ornamenti');
    expect(router.navigate.calls.mostRecent().args[1]?.queryParams).toEqual({ type: 'Vaze,Lampe,Ornamenti', page: null });
    component.clearAll();
    expect(router.navigate.calls.mostRecent().args[1]?.queryParams).toEqual(jasmine.objectContaining({
      type: null, search: null, minPrice: null, maxPrice: null,
    }));
  });
});
