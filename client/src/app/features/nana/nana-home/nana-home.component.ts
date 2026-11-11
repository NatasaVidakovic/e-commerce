import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HomeComponent } from '../../home/home.component';
import { ThemeService } from '../../../core/services/theme.service';
import { CartService } from '../../../core/services/cart.service';
import { AccountService } from '../../../core/services/account.service';
import { SnackbarService } from '../../../core/services/snackbar.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';
import { Product } from '../../../shared/models/product';
import { ShopService } from '../../../core/services/shop.service';
import { loadNanaCatalog } from '../nana-catalog';

// The Nana homepage is a quiet gallery: every product as an image with one add-to-bag button.
@Component({
  selector: 'app-nana-home',
  imports: [RouterLink, TranslatePipe, NoliIconComponent],
  templateUrl: './nana-home.component.html',
  styleUrl: './nana-home.component.scss',
})
export class NanaHomeComponent extends HomeComponent {
  private readonly nanaTheme = inject(ThemeService);
  private readonly cart = inject(CartService);
  private readonly snack = inject(SnackbarService);
  readonly account = inject(AccountService);
  private readonly nanaShop = inject(ShopService);
  private readonly adding = signal<ReadonlySet<number>>(new Set());

  readonly heroImage = computed(() => this.nanaTheme.themeConfig().welcomeImageUrl || '/brand/nana/hero.jpg');
  readonly showHeroImage = computed(() => this.nanaTheme.themeConfig().showWelcomeImage !== false);
  readonly packaging = [
    { image: '/brand/nana/pack-box.jpg', alt: 'NANA.PACK_BOX_ALT' },
    { image: '/brand/nana/pack-open.jpg', alt: 'NANA.PACK_OPEN_ALT' },
    { image: '/brand/nana/pack-bag.jpg', alt: 'NANA.PACK_BAG_ALT' },
  ];

  readonly benefits = [
    { icon: 'truck', title: 'NANA.BENEFIT_DELIVERY', text: 'NANA.BENEFIT_DELIVERY_TEXT' },
    { icon: 'gift', title: 'NANA.BENEFIT_GIFT', text: 'NANA.BENEFIT_GIFT_TEXT' },
    { icon: 'shield', title: 'NANA.BENEFIT_SECURE', text: 'NANA.BENEFIT_SECURE_TEXT' },
  ];

  override ngOnInit(): void {
    super.ngOnInit();
    this.loadCollection();
  }

  // Only pieces that suit the Nana look; the base loader would include Noli demo records.
  override loadCollection(): void {
    this.collectionLoading = true;
    this.collectionError = false;
    loadNanaCatalog(this.nanaShop).subscribe({
      next: ({ products }) => { this.collectionProducts = products; this.collectionLoading = false; },
      error: () => { this.collectionError = true; this.collectionLoading = false; },
    });
  }

  isAdding(id: number): boolean {
    return this.adding().has(id);
  }

  async addToBag(product: Product): Promise<void> {
    if (this.isAdding(product.id) || product.quantityInStock === 0) return;
    this.adding.update(ids => new Set(ids).add(product.id));
    const added = await this.cart.addItemToCart(product);
    this.adding.update(ids => { const next = new Set(ids); next.delete(product.id); return next; });
    if (added) this.snack.success('MESSAGES.ITEM_ADDED_CART', { duration: 2000 });
    else this.snack.error('UI.CART_ERROR');
  }
}
