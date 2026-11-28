import { Component, inject, input } from '@angular/core';
import { CatalogTextPipe } from '../../../shared/pipes/catalog-text-pipe';
import { CartItem } from '../../../shared/models/cart';
import { RouterLink } from '@angular/router';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';
import { CartService } from '../../../core/services/cart.service';
import { MatIconButton } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { BrandingService } from '../../../core/services/branding.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';

@Component({
  selector: 'app-cart-item',
  imports: [
    CatalogTextPipe,
    RouterLink,
    MatIcon,
    CurrencyPipe,
    MatIconButton,
    TranslatePipe,
    NoliIconComponent
  ],
  templateUrl: './cart-item.component.html',
  styleUrl: './cart-item.component.scss'
})
export class CartItemComponent {
  cartService = inject(CartService);
  readonly branding = inject(BrandingService);
  item = input.required<CartItem>();

  incrementQuantity() {
    this.cartService.addItemToCart(this.item());
  }

  decrementQuantity() {
    this.cartService.removeItemFromCart(this.item().productId, 1, this.item().personalization, this.item().color);
  }

  removeItemFromCart() {
    this.cartService.removeItemFromCart(this.item().productId, this.item().quantity, this.item().personalization, this.item().color);
  }
}
