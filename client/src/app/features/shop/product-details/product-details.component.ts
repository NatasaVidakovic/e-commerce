import { BrandingService } from '../../../core/services/branding.service';
import { NANA_PRODUCT_DATA } from '../../nana/nana-product-data';
import { ProductPrintModelComponent } from '../../../shared/components/product-print-model/product-print-model.component';
import { CatalogTextPipe } from '../../../shared/pipes/catalog-text-pipe';
import { Component, inject, OnInit, OnDestroy, HostListener, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { isNanaPiece, NANA_CATALOG_FILTERS } from '../../nana/nana-catalog';
import { BaseDataViewModelRequest } from '../../../shared/models/dynamic-filtering';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { ShopService } from '../../../core/services/shop.service';
import { PERSONALIZATION_MAX_LENGTH, Product, PRODUCT_COLOR_SWATCHES } from '../../../shared/models/product';
import { isSameCartLine } from '../../../shared/models/cart';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { CartService } from '../../../core/services/cart.service';
import { AccountService } from '../../../core/services/account.service';
import { ProductReviewsComponent } from '../product-reviews/product-reviews';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { FavouritesService } from '../../../core/services/favourites.service';
import { CurrencyPipe } from '../../../shared/pipes/currency.pipe';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';
import { NoliReactionService } from '../../../core/services/noli-reaction.service';

@Component({
  selector: 'app-product-details',
  imports: [CatalogTextPipe,
    NoliIconComponent,
    ProductPrintModelComponent,
    MatIcon,
    CurrencyPipe,
    CommonModule,
    ProductReviewsComponent,
    TranslateModule,
    RouterLink
  ],
  templateUrl: './product-details.component.html',
  styleUrl: './product-details.component.scss'
})
export class ProductDetailsComponent implements OnInit, OnDestroy {
  readonly branding = inject(BrandingService);
  private readonly translate = inject(TranslateService);
  private destroy$ = new Subject<void>();
  private shopService = inject(ShopService);
  private cartService = inject(CartService);
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private snackbar = inject(SnackbarService);
  private favouritesService = inject(FavouritesService);
  private reaction = inject(NoliReactionService);
  readonly savingCart = signal(false);
  readonly savingFavourite = signal(false);
  product?: Product & { reviews?: any[] };
  get nanaProductData() {
    return this.branding.isNana() && this.product?.brand === 'Nana'
      ? NANA_PRODUCT_DATA[this.product.name] : undefined;
  }
  formatDimension(millimetres: number): string {
    return millimetres.toLocaleString(this.translate.currentLang === 'en' ? 'en-GB' : 'sr-Latn', {
      maximumFractionDigits: 2,
    });
  }
  quantityInCart = 0;
  quantity = 1;
  /** Name the customer wants on a personalizable product. */
  personalization = '';
  readonly personalizationMax = PERSONALIZATION_MAX_LENGTH;
  /** Colour the piece will be printed in (first option by default). */
  selectedColor?: string;
  currentImageIndex = 0;
  lightboxOpen = false;
  lightboxIndex = 0;
  activeTab: 'description' | 'reviews' = 'description';
  suggestedProducts: Product[] = [];
  public accountService = inject(AccountService);
  isFavourite: boolean = false;

  get allImages(): string[] {
    if (!this.product) return [];
    const imgs = this.product.images?.map(i => i.url) || [];
    if (imgs.length === 0) return [this.product.pictureUrl];
    return imgs;
  }

  get currentImage(): string {
    return this.allImages[this.currentImageIndex] || this.product?.pictureUrl || '';
  }

  get reviewCount(): number {
    return this.product?.reviews?.length || 0;
  }

  prevImage(): void {
    if (this.allImages.length <= 1) return;
    this.currentImageIndex = (this.currentImageIndex - 1 + this.allImages.length) % this.allImages.length;
  }

  nextImage(): void {
    if (this.allImages.length <= 1) return;
    this.currentImageIndex = (this.currentImageIndex + 1) % this.allImages.length;
  }

  selectImage(index: number): void {
    this.currentImageIndex = index;
  }

  openLightbox(index: number): void {
    this.lightboxIndex = index;
    this.lightboxOpen = true;
  }

  closeLightbox(): void {
    this.lightboxOpen = false;
  }

  lightboxPrev(): void {
    this.lightboxIndex = (this.lightboxIndex - 1 + this.allImages.length) % this.allImages.length;
  }

  lightboxNext(): void {
    this.lightboxIndex = (this.lightboxIndex + 1) % this.allImages.length;
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    if (!this.lightboxOpen) return;
    if (e.key === 'Escape')     { this.closeLightbox(); }
    if (e.key === 'ArrowLeft')  { this.lightboxPrev(); }
    if (e.key === 'ArrowRight') { this.lightboxNext(); }
  }

  incrementQuantity(): void {
    if (!this.product) return;
    if (this.quantity < this.product.quantityInStock) {
      this.quantity++;
    }
  }

  decrementQuantity(): void {
    if (this.quantity > 1) this.quantity--;
  }

  /** A personalizable product cannot go into the bag without a name. */
  get needsName(): boolean {
    return !!this.product?.isPersonalizable && !this.personalization.trim();
  }

  onPersonalizationInput(value: string): void {
    this.personalization = value.slice(0, this.personalizationMax);
    this.updateQuantityInBasket();
  }

  get colorOptions(): string[] {
    return this.product?.colorOptions ?? [];
  }

  swatch(color: string): string {
    return PRODUCT_COLOR_SWATCHES[color] ?? color;
  }

  selectColor(color: string): void {
    this.selectedColor = color;
    this.updateQuantityInBasket();
  }

  private get cartPersonalization(): string | undefined {
    return this.product?.isPersonalizable ? this.personalization.trim() || undefined : undefined;
  }

  ngOnInit() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    this.activatedRoute.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const id = params.get('id');
      if (!id) return;
      this.currentImageIndex = 0;
      this.activeTab = 'description';
      this.suggestedProducts = [];
      this.loadProduct(+id);
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProduct(id: number) {
    this.shopService.getProduct(id).subscribe({
      next: product => {
        this.product = product;
        this.personalization = '';
        this.selectedColor = product.colorOptions?.[0];
        this.updateQuantityInBasket();
        this.loadSuggestedProducts(product);
        // Only check favorite status for logged-in non-admin users
        if (this.accountService.currentUser() && !this.accountService.isAdmin()) {
          this.checkFavoriteStatus(id);
        }
      },
      error: error => { console.error('Failed to load product:', error); this.snackbar.errorFrom(error, 'ERROR_MESSAGES.FAILED_LOAD_PRODUCT'); }
    });
  }


  loadSuggestedProducts(product: Product) {
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 5,
      column: 'Name',
      accessor: '',
      ascending: true,
      descending: false,
      filters: product.type ? [[{
        propertyName: 'type',
        firstLevel: '',
        secondLevel: '',
        operationType: 'Equal' as const,
        dataType: 'String' as const,
        value: product.type,
        defaultFilter: false,
        multipleValues: false
      }]] : []
    };
    if (this.branding.isNana()) request.filters = [...request.filters, ...NANA_CATALOG_FILTERS];
    this.shopService.filterProducts(request).subscribe({
      next: response => {
        this.suggestedProducts = (response.data || [])
          .filter(p => p.id !== product.id && (!this.branding.isNana() || isNanaPiece(p)))
          .slice(0, 4);
      },
      error: () => {}
    });
  }

  async updateCart(event: MouseEvent): Promise<void> {
    if (!this.product || this.savingCart()) return;
    if (this.needsName) { this.snackbar.error('PRODUCT.PERSONALIZATION_REQUIRED'); return; }
    const button = event.currentTarget as HTMLElement;
    this.savingCart.set(true);
    if (this.quantity > this.quantityInCart) {
      const itemsToAdd = this.quantity - this.quantityInCart;
      const added = await this.cartService.addItemToCart(this.product, itemsToAdd, this.cartPersonalization, this.selectedColor);
      if (added) {
        this.quantityInCart = this.quantity;
        this.reaction.burst(button, 'stars');
        this.snackbar.success(this.branding.isNoli() ? 'NOLI.ADDED' : 'MESSAGES.ITEM_ADDED_CART', { duration: 2200 });
      } else this.snackbar.error(this.branding.isNoli() ? 'NOLI.CART_ERROR' : 'UI.CART_ERROR');
    } else {
      const itemsToRemove = this.quantityInCart - this.quantity;
      try {
        await this.cartService.removeItemFromCart(this.product.id, itemsToRemove, this.cartPersonalization, this.selectedColor);
        this.quantityInCart = this.quantity;
      } catch { this.snackbar.error(this.branding.isNoli() ? 'NOLI.CART_ERROR' : 'UI.CART_ERROR'); }
    }
    this.savingCart.set(false);
  }

  async buyNow(): Promise<void> {
    if (!this.product || this.savingCart()) return;
    if (this.needsName) { this.snackbar.error('PRODUCT.PERSONALIZATION_REQUIRED'); return; }
    this.savingCart.set(true);
    const added = await this.cartService.addItemToCart(this.product, this.quantity, this.cartPersonalization, this.selectedColor);
    this.savingCart.set(false);
    if (added) this.router.navigate(['/cart']);
    else this.snackbar.error(this.branding.isNoli() ? 'NOLI.CART_ERROR' : 'UI.CART_ERROR');
  }

  updateQuantityInBasket() {
    const product = this.product;
    this.quantityInCart = product
      ? this.cartService.cart()?.items.find(item => isSameCartLine(item, product.id, this.cartPersonalization, this.selectedColor))?.quantity || 0
      : 0;
    this.quantity = this.quantityInCart || 1;
  }

  getButtonText() {
    return this.quantityInCart > 0 ? 'PRODUCT.UPDATE_CART' : 'PRODUCT.ADD_TO_CART';
  }

  onReviewsChanged(reviews: any[]) {
    if (!this.product) return;
    this.product.reviews = reviews;
    if (reviews.length > 0) {
      const sum = reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0);
      this.product.rating = parseFloat((sum / reviews.length).toFixed(1));
    } else {
      this.product.rating = 0;
    }
  }

  checkFavoriteStatus(productId: number): void {
    this.favouritesService.getFavouriteProducts().subscribe({
      next: (favorites: any[]) => {
        this.isFavourite = favorites.some(fav => fav.productId === productId);
      },
      error: () => {
        // If there's an error getting favorites, assume it's not a favorite
        this.isFavourite = false;
      }
    });
  }

  toggleFavorite(event: MouseEvent): void {
    // Guests see the heart too; it takes them to sign in and back to this product.
    if (!this.accountService.currentUser()) {
      this.router.navigate(['/account/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    if (!this.product || this.savingFavourite()) return;
    const button = event.currentTarget as HTMLElement;
    this.savingFavourite.set(true);

    const productId = this.product.id;

    if (!this.isFavourite) {
      this.favouritesService.addToFavourites(productId).subscribe({
        next: () => {
          this.isFavourite = true;
          this.savingFavourite.set(false);
          this.reaction.burst(button, 'hearts');
          this.snackbar.success('MESSAGES.ITEM_ADDED_FAVOURITES');
        },
        error: (error) => {
          this.savingFavourite.set(false);
          this.snackbar.errorFrom(error, 'ERROR_MESSAGES.FAILED_ADD_FAVORITES');
        }
      });
    } else {
      this.favouritesService.removeFromFavourites(productId).subscribe({
        next: () => {
          this.isFavourite = false;
          this.savingFavourite.set(false);
          this.snackbar.success('MESSAGES.ITEM_REMOVED_FAVOURITES');
        },
        error: (error) => {
          this.savingFavourite.set(false);
          this.snackbar.errorFrom(error, 'ERROR_MESSAGES.FAILED_REMOVE_FAVORITES');
        }
      });
    }
  }

  goBackToShop() {
    const returnUrl = sessionStorage.getItem('shop_return_url');
    sessionStorage.removeItem('shop_return_url');

    if (returnUrl) {
      try {
        const url = new URL(returnUrl);
        const queryParams: Record<string, string> = {};
        url.searchParams.forEach((value, key) => {
          queryParams[key] = value;
        });
        const hasParams = Object.keys(queryParams).length > 0;
        this.router.navigate([url.pathname], hasParams ? { queryParams } : {});
      } catch {
        this.router.navigate(['/shop']);
      }
    } else {
      this.router.navigate(['/shop']);
    }
  }

  trackByIndex(index: number): number {
    return index;
  }

  trackByProductId(_index: number, product: Product): number {
    return product.id;
  }
}
