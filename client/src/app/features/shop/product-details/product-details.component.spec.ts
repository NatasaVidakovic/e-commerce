import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { ProductDetailsComponent } from './product-details.component';
import { AccountService } from '../../../core/services/account.service';
import { BrandingService } from '../../../core/services/branding.service';
import { CartService } from '../../../core/services/cart.service';
import { CurrencyService } from '../../../core/services/currency.service';
import { FavouritesService } from '../../../core/services/favourites.service';
import { NoliReactionService } from '../../../core/services/noli-reaction.service';
import { ShopService } from '../../../core/services/shop.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { Product } from '../../../shared/models/product';

describe('Product material visibility', () => {
  let fixture: ComponentFixture<ProductDetailsComponent>;
  const admin = signal(false);
  const user = signal<object | null>(null);

  beforeEach(() => {
    admin.set(false);
    user.set(null);
    TestBed.configureTestingModule({
      imports: [ProductDetailsComponent],
      providers: [provideRouter([]), provideTranslateService(),
        {provide: AccountService, useValue: {isAdmin: admin, currentUser: user}},
        {provide: BrandingService, useValue: {isNana: () => true, isNoli: () => false, isLumen: () => false, usesStudioLayout: () => true}},
        {provide: CartService, useValue: {}},
        {provide: FavouritesService, useValue: {}},
        {provide: NoliReactionService, useValue: {}},
        {provide: ShopService, useValue: {}},
        {provide: SnackbarService, useValue: {}},
        {provide: CurrencyService, useValue: {
          getCurrentCurrency: () => ({code: 'BAM', symbol: 'KM', decimalPlaces: 2}),
          getFormattingLocale: () => 'sr-Latn-BA', formatCurrency: () => '69,00 KM'
        }}]
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('sr', {NANA: {
      PRINTED_COLOUR: 'Boja po tvom izboru', MATERIAL_AND_DESIGN: 'Materijal i dizajn', DESIGN_BY: 'Dizajn:'
    }});
    translate.use('sr');
    fixture = TestBed.createComponent(ProductDetailsComponent);
    fixture.componentInstance.product = {
      id: 79, name: 'Cumulis lampa', brand: 'Nana', description: 'Lampa', price: 69,
      pictureUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',
      quantityInStock: 12, colorOptions: ['white', 'pink', 'beige', 'olive']
    } as Product;
  });

  for (const role of ['guest', 'customer']) {
    it(`shows material and colour text directly for a ${role}`, () => {
      if (role === 'customer') user.set({email: 'customer@example.test'});
      fixture.detectChanges();
      const page: HTMLElement = fixture.nativeElement;
      expect(page.querySelector('.nana-product-material')?.textContent?.trim()).toBe('PLA · Boja po tvom izboru');
      expect(page.querySelector('details.nana-product-provenance')).toBeNull();
      expect(page.querySelector('app-product-print-model')).toBeNull();
      expect(page.textContent).not.toContain('Dizajn:');
      expect(page.querySelectorAll('[role="radio"]').length).toBe(4);
    });
  }

  it('keeps the design and print model controls available to administrators', () => {
    admin.set(true);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('.nana-product-material')).toBeNull();
    expect(page.querySelector('details.nana-product-provenance summary')?.textContent).toBe('Materijal i dizajn');
    expect(page.querySelector('details.nana-product-provenance')?.textContent).toContain('Dizajn:');
    expect(page.querySelector('app-product-print-model')).not.toBeNull();
  });
});
