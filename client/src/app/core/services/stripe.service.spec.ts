import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { AccountService } from './account.service';
import { BrandingService } from './branding.service';
import { CartService } from './cart.service';
import { StripeService } from './stripe.service';

describe('StripeService appearance', () => {
  function create(isNana: boolean) {
    TestBed.configureTestingModule({ providers: [
      StripeService,
      { provide: HttpClient, useValue: {} },
      { provide: CartService, useValue: {} },
      { provide: AccountService, useValue: {} },
      { provide: BrandingService, useValue: { isNana: () => isNana } },
    ] });
    return TestBed.inject(StripeService);
  }

  it('keeps the default Stripe look outside Nana', () => {
    expect(create(false).elementsAppearance()).toEqual({ labels: 'floating' });
  });

  it('gives Nana borderless, rounded Stripe inputs on a soft wash', () => {
    const appearance = create(true).elementsAppearance();
    expect(appearance.theme).toBe('flat');
    expect(appearance.variables?.borderRadius).toBe('12px');
    expect(appearance.rules?.['.Input']).toEqual(jasmine.objectContaining({ border: 'none', boxShadow: 'none' }));
  });
});
