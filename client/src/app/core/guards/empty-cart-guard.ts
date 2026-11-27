import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Cart } from '../../shared/models/cart';
import { CartService } from '../services/cart.service';
import { SnackbarService } from '../services/snackbar.service';

const hasItems = (cart: Cart | null | undefined) => !!cart && cart.items.length > 0;

export const emptyCartGuard: CanActivateFn = () => {
  const cartService = inject(CartService);
  const router = inject(Router);
  const snack = inject(SnackbarService);

  if (hasItems(cartService.cart())) return true;

  // On a full page load (refresh, return from a payment redirect) the cart request started by
  // InitService may still be in flight, so load it here before deciding.
  const cartId = cartService.getCartIdForUser();
  const cart$ = cartId && !cartService.cart()
    ? cartService.getCart(cartId).pipe(catchError(() => of(null)))
    : of(cartService.cart());

  return cart$.pipe(
    map(cart => {
      if (hasItems(cart)) return true;
      snack.error('UI.YOUR_CART_IS_EMPTY');
      return router.createUrlTree(['/cart']);
    })
  );
};
