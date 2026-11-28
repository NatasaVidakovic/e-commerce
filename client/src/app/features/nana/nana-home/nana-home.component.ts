import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HomeComponent } from '../../home/home.component';
import { ThemeService } from '../../../core/services/theme.service';
import { CartService } from '../../../core/services/cart.service';
import { AccountService } from '../../../core/services/account.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';
import { NanaLogoComponent } from '../../../shared/components/nana-logo/nana-logo.component';
import { Product } from '../../../shared/models/product';
import { ShopService } from '../../../core/services/shop.service';
import { FavouritesService } from '../../../core/services/favourites.service';
import { loadNanaCatalog, nanaCategoryRank } from '../nana-catalog';
import { NANA_PRODUCT_DATA } from '../nana-product-data';

// The Nana homepage is a quiet gallery: every product as an image with one add-to-bag button.
@Component({
  selector: 'app-nana-home',
  imports: [RouterLink, TranslatePipe, NoliIconComponent, NanaLogoComponent],
  templateUrl: './nana-home.component.html',
  styleUrl: './nana-home.component.scss',
})
export class NanaHomeComponent extends HomeComponent {
  private readonly nanaTheme = inject(ThemeService);
  private readonly cart = inject(CartService);
  private readonly snack = inject(SnackbarService);
  private readonly nanaRouter = inject(Router);
  readonly account = inject(AccountService);
  private readonly nanaShop = inject(ShopService);
  private readonly adding = signal<ReadonlySet<number>>(new Set());
  private readonly favourites = inject(FavouritesService);
  private readonly favouriteIds = signal<ReadonlySet<number>>(new Set());
  private readonly savingFavourites = signal<ReadonlySet<number>>(new Set());

  readonly showHeroImage = computed(() => this.nanaTheme.themeConfig().showWelcomeImage !== false);
  // Three real photos of printed pieces, in the same cream tone as the covers, fill the entrance;
  // an administrator's welcome image takes the first place.
  readonly heroPhotos = computed(() => {
    const configured = this.nanaTheme.themeConfig().welcomeImageUrl;
    const first = configured && configured !== '/brand/nana/hero.jpg'
      ? configured : '/brand/nana/products/decor/cumulis-lampa-cover.jpg';
    return [
      first,
      '/brand/nana/products/decor/japandi-set-cover.jpg',
      '/brand/nana/products/decor/geometrijska-saksija-cover.jpg',
    ];
  });
  // Real photographs of printed pieces at home.
  readonly packaging = [
    { image: '/brand/nana/story/story-kitchen.jpg', alt: 'NANA.STORY_KITCHEN_ALT' },
    { image: '/brand/nana/story/story-detail.jpg', alt: 'NANA.STORY_DETAIL_ALT' },
    { image: '/brand/nana/story/story-simple.jpg', alt: 'NANA.STORY_SIMPLE_ALT' },
  ];

  readonly benefits = [
    { icon: 'truck', title: 'NANA.BENEFIT_DELIVERY', text: 'NANA.BENEFIT_DELIVERY_TEXT' },
    { icon: 'gift', title: 'NANA.BENEFIT_GIFT', text: 'NANA.BENEFIT_GIFT_TEXT' },
    { icon: 'shield', title: 'NANA.BENEFIT_SECURE', text: 'NANA.BENEFIT_SECURE_TEXT' },
  ];

  get collectionCategories(): string[] {
    const present = [...new Set(this.collectionProducts.map(p => p.productType?.name || p.type).filter(Boolean))];
    return present.sort((a, b) => nanaCategoryRank(a) - nanaCategoryRank(b) || a.localeCompare(b));
  }

  override ngOnInit(): void {
    super.ngOnInit();
    this.loadCollection();
    this.loadFavourites();
  }

  // Only pieces that suit the Nana look; the base loader would include Noli demo records.
  override loadCollection(): void {
    this.collectionLoading = true;
    this.collectionError = false;
    loadNanaCatalog(this.nanaShop).subscribe({
      next: ({ products }) => {
        // One natural flow: category by category, then the curated order, then by name.
        // The home gallery shows pieces whose first photo is light; the rest stay in the shop.
        this.collectionProducts = [...products].filter(p => NANA_PRODUCT_DATA[p.name]?.homeGallery !== false).sort((a, b) =>
          nanaCategoryRank(a.productType?.name || a.type) - nanaCategoryRank(b.productType?.name || b.type)
          || (NANA_PRODUCT_DATA[a.name]?.homeOrder ?? Number.MAX_SAFE_INTEGER)
          - (NANA_PRODUCT_DATA[b.name]?.homeOrder ?? Number.MAX_SAFE_INTEGER)
          || a.name.localeCompare(b.name));
        this.collectionLoading = false;
      },
      error: () => { this.collectionError = true; this.collectionLoading = false; },
    });
  }

  isFavourite(id: number): boolean {
    return this.favouriteIds().has(id);
  }

  savingFavourite(id: number): boolean {
    return this.savingFavourites().has(id);
  }

  private loadFavourites(): void {
    if (!this.account.currentUser() || this.account.isAdmin()) return;
    this.favourites.getFavouriteProducts().subscribe({
      next: list => this.favouriteIds.set(new Set(list.map(f => f.productId))),
      error: () => this.favouriteIds.set(new Set()),
    });
  }

  /** Guests are sent to sign in and come back here; signed-in customers toggle the heart in place. */
  toggleFavourite(product: Product): void {
    if (!this.account.currentUser()) {
      this.nanaRouter.navigate(['/account/login'], { queryParams: { returnUrl: '/' } });
      return;
    }
    const id = product.id;
    if (this.savingFavourite(id)) return;
    const wasFavourite = this.isFavourite(id);
    const update = (set: ReadonlySet<number>, add: boolean) => { const next = new Set(set); if (add) next.add(id); else next.delete(id); return next; };
    this.savingFavourites.update(s => update(s, true));
    this.favouriteIds.update(s => update(s, !wasFavourite));
    const request = wasFavourite ? this.favourites.removeFromFavourites(id) : this.favourites.addToFavourites(id);
    request.subscribe({
      next: () => this.savingFavourites.update(s => update(s, false)),
      error: () => {
        this.favouriteIds.update(s => update(s, wasFavourite));
        this.savingFavourites.update(s => update(s, false));
        this.snack.error(wasFavourite ? 'ERROR_MESSAGES.FAILED_REMOVE_FAVORITES' : 'ERROR_MESSAGES.FAILED_ADD_FAVORITES');
      },
    });
  }

  isAdding(id: number): boolean {
    return this.adding().has(id);
  }

  async addToBag(product: Product): Promise<void> {
    if (this.isAdding(product.id) || product.quantityInStock === 0) return;
    // Personalizable pieces need a name first, which is entered on the product page.
    if (product.isPersonalizable) { this.nanaRouter.navigate(['/shop', product.id]); return; }
    this.adding.update(ids => new Set(ids).add(product.id));
    const added = await this.cart.addItemToCart(product);
    this.adding.update(ids => { const next = new Set(ids); next.delete(product.id); return next; });
    if (added) this.snack.success('MESSAGES.ITEM_ADDED_CART', { duration: 2000 });
    else this.snack.error('UI.CART_ERROR');
  }
}
