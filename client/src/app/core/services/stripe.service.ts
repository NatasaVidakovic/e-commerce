import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { Cart } from '../../shared/models/cart';
import { CartService } from './cart.service';
import type { Appearance, ConfirmationToken, CssFontSource, Stripe, StripeAddressElement, StripeAddressElementOptions, StripeElements, StripePaymentElement } from '@stripe/stripe-js';
import { loadStripe } from '@stripe/stripe-js/pure';
import { AccountService } from './account.service';
import { BrandingService } from './branding.service';

@Injectable({
  providedIn: 'root'
})
export class StripeService {
  baseUrl = environment.baseUrl;
  private stripePromise?: Promise<Stripe | null>;
  private cartService = inject(CartService);
  private accountService = inject(AccountService);
  private http = inject(HttpClient);
  private branding = inject(BrandingService);
  clientSecret?: string;
  private elements?: StripeElements;
  private addressElement?: StripeAddressElement;
  private paymentElement?: StripePaymentElement;

  getStripeInstance(): Promise<Stripe | null> {
    this.stripePromise ??= this.getStripePublishableKey()
      .then(key => loadStripe(key));

    return this.stripePromise;
  }

  private async getStripePublishableKey(): Promise<string> {
    if (environment.stripePublicKey) return environment.stripePublicKey;

    const config = await firstValueFrom(
      this.http.get<{ stripePublishableKey: string }>(this.baseUrl + 'payments/config')
    );

    if (!config.stripePublishableKey) throw new Error('Stripe publishable key is not configured');
    return config.stripePublishableKey;
  }

  async initializeElements() {
    if (!this.elements) {
      const stripe = await this.getStripeInstance();
      if (stripe) {
        const cart = await firstValueFrom(this.createOrUpdatePaymentIntent());
        this.elements = stripe.elements({
          clientSecret: cart.clientSecret,
          appearance: this.elementsAppearance(),
          fonts: this.elementsFonts(),
        });
      } else {
        throw new Error('Stripe has not been loaded');
      }
    }
    return this.elements;
  }

  /** Nana fields are soft rounded washes without outlines; Stripe's own inputs follow the same look. */
  elementsAppearance(): Appearance {
    if (!this.branding.isNana()) return { labels: 'floating' };

    const root = document.documentElement;
    const css = getComputedStyle(root);
    const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const dark = root.getAttribute('data-theme') === 'dark';
    const wash = dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(74, 69, 65, 0.05)';
    const washStrong = dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(74, 69, 65, 0.09)';
    const line = dark ? '#564c44' : '#d9d2cc';
    const muted = token('--color-text-tertiary', '#7e7772');

    return {
      theme: 'flat',
      labels: 'floating',
      variables: {
        fontFamily: 'Montserrat, "Helvetica Neue", Arial, sans-serif',
        fontSizeBase: '14px',
        fontWeightNormal: '400',
        colorPrimary: token('--color-primary', '#6b5a4e'),
        colorBackground: token('--color-bg-primary', '#ffffff'),
        colorText: token('--color-input-text', '#3d332c'),
        colorTextSecondary: muted,
        colorTextPlaceholder: token('--color-input-placeholder', '#8f857e'),
        colorDanger: token('--color-error', '#9a4f3e'),
        borderRadius: '12px',
        focusOutline: 'none',
        focusBoxShadow: `inset 0 0 0 1px ${line}`,
      },
      rules: {
        '.Input': { backgroundColor: wash, border: 'none', boxShadow: 'none' },
        '.Input:hover': { backgroundColor: washStrong },
        '.Input:focus': { backgroundColor: washStrong, boxShadow: `inset 0 0 0 1px ${line}` },
        '.Label': { color: muted, fontWeight: '400' },
        '.Tab, .Block, .PickerItem': { backgroundColor: wash, border: 'none', boxShadow: 'none' },
        '.Tab:hover, .PickerItem:hover': { backgroundColor: washStrong },
        '.Tab--selected, .PickerItem--selected': { backgroundColor: washStrong, boxShadow: `inset 0 0 0 1px ${line}` },
      },
    };
  }

  private elementsFonts(): CssFontSource[] | undefined {
    return this.branding.isNana()
      ? [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500&display=swap' }]
      : undefined;
  }

  async createPaymentElement() {
    if (!this.paymentElement) {
      const elements = await this.initializeElements();
      if (elements) {
        this.paymentElement = elements.create('payment');
      } else {
        throw new Error('Elements instance has not been initialised');
      }
    }
    return this.paymentElement;
  }


  async createAddressElement() {
    if (!this.addressElement) {
      const elements = await this.initializeElements();
      if (elements) {
        const user = this.accountService.currentUser();
        let defaultValues: StripeAddressElementOptions['defaultValues'] = {};

        if (user) {
          defaultValues.name = user.firstName + ' ' + user.lastName;
        }

        if (user?.address) {
          defaultValues.address = {
            line1: user.address.line1,
            line2: user.address.line2,
            city: user.address.city,
            country: user.address.country,
            postal_code: user.address.postalCode
          };
        }

        const options: StripeAddressElementOptions = {
          mode: 'shipping',
          defaultValues
        };
        this.addressElement = elements.create('address', options);
      } else {
        throw new Error('Elements instance has not been loaded');
      }
    }
    return this.addressElement;
  }

  async createConfirmationToken() {
    const stripe = await this.getStripeInstance();
    const elements = await this.initializeElements();
    const result = await elements.submit();
    if (result.error) throw new Error(result.error.message);
    if (stripe) {
      return await stripe.createConfirmationToken({ elements });
    } else {
      throw new Error('Stripe not available');
    }
  }

  async confirmPayment(confirmationToken: ConfirmationToken) {
    const stripe = await this.getStripeInstance();
    const elements = await this.initializeElements();
    const result = await elements.submit();
    if (result.error) throw new Error(result.error.message);

    const clientSecret = this.cartService.cart()?.clientSecret;
    if (stripe && clientSecret) {
      return await stripe.confirmPayment({
        clientSecret: clientSecret,
        confirmParams: {
          confirmation_token: confirmationToken.id
        },
        redirect: 'if_required'
      })
    } else {
      throw new Error('Unable to load stripe');
    }
  }

  createOrUpdatePaymentIntent() {
    const cart = this.cartService.cart();
    const hasClientSecret = !!cart?.clientSecret;
    if (!cart) throw new Error('Problem with cart');
    return this.http.post<Cart>(this.baseUrl + 'payments/' + cart.id, {}).pipe(
      map(async cart => {
        if (!hasClientSecret) {
          await firstValueFrom(this.cartService.setCart(cart));
          return cart;
        }
        return cart;
      })
    )
  }

  disposeElements() {
    this.elements = undefined;
    this.addressElement = undefined;
    this.paymentElement = undefined;
  }
}
