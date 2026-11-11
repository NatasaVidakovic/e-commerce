import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CatalogTextPipe } from '../../../shared/pipes/catalog-text-pipe';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';
import { CurrencyService } from '../../../core/services/currency.service';

interface Chip { label: string; remove: Params; }

/**
 * Quiet shop toolbar for Nana. The shop already reads search, type, price, sort and discount
 * from the URL, so this toolbar only rewrites query parameters and the shop reloads itself.
 */
@Component({
  selector: 'app-nana-shop-filters',
  imports: [TranslatePipe, CatalogTextPipe, NoliIconComponent],
  templateUrl: './nana-shop-filters.component.html',
  styleUrl: './nana-shop-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NanaShopFiltersComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly currency = inject(CurrencyService);

  readonly types = input<string[]>([]);
  readonly sortOptions = input<{ label: string }[]>([]);
  readonly hasActiveDiscounts = input(false);

  readonly panelOpen = signal(false);
  private readonly params = toSignal(this.route.queryParams, { initialValue: this.route.snapshot.queryParams });

  readonly activeTypes = computed(() => String(this.params()['type'] ?? '').split(',').filter(Boolean));
  readonly search = computed(() => String(this.params()['search'] ?? ''));
  readonly minPrice = computed(() => this.params()['minPrice'] ?? '');
  readonly maxPrice = computed(() => this.params()['maxPrice'] ?? '');
  readonly sortIndex = computed(() => Number(this.params()['sort'] ?? 0) || 0);
  readonly discountedOnly = computed(() => this.params()['discountedOnly'] === 'true');

  readonly chips = computed<Chip[]>(() => {
    const p = this.params();
    const chips: Chip[] = this.activeTypes().map(type => ({
      label: type,
      remove: { type: this.activeTypes().filter(t => t !== type).join(',') || null },
    }));
    if (this.search()) chips.push({ label: `“${this.search()}”`, remove: { search: null } });
    const min = this.minPrice(), max = this.maxPrice();
    if (min !== '' || max !== '') {
      const format = (v: unknown) => this.currency.formatCurrency(Number(v));
      const label = min !== '' && max !== '' ? `${format(min)} – ${format(max)}`
        : min !== '' ? `${this.translate.instant('NANA.FROM')} ${format(min)}`
        : `${this.translate.instant('NANA.TO')} ${format(max)}`;
      chips.push({ label, remove: { minPrice: null, maxPrice: null } });
    }
    if (this.discountedOnly()) chips.push({ label: this.translate.instant('NANA.ON_SALE'), remove: { discountedOnly: null } });
    if (p['discountId']) {
      chips.push({ label: p['discountName'] || this.translate.instant('NANA.ON_SALE'), remove: { discountId: null, discountName: null } });
    }
    return chips;
  });

  isActive(type: string): boolean {
    return this.activeTypes().includes(type);
  }

  toggleType(type: string): void {
    const next = this.isActive(type) ? this.activeTypes().filter(t => t !== type) : [...this.activeTypes(), type];
    this.update({ type: next.join(',') || null });
  }

  showAll(): void {
    this.update({ type: null });
  }

  applySearch(value: string): void {
    this.update({ search: value.trim() || null });
  }

  applyPrice(min: string, max: string): void {
    this.update({ minPrice: min === '' ? null : Math.max(0, Number(min)), maxPrice: max === '' ? null : Math.max(0, Number(max)) });
  }

  applySort(index: string): void {
    this.update({ sort: Number(index) || null });
  }

  toggleDiscounted(): void {
    this.update({ discountedOnly: this.discountedOnly() ? null : 'true' });
  }

  remove(chip: Chip): void {
    this.update(chip.remove);
  }

  clearAll(): void {
    this.update({ type: null, search: null, minPrice: null, maxPrice: null, discountedOnly: null, discountId: null, discountName: null });
  }

  private update(changes: Params): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: { ...changes, page: null }, queryParamsHandling: 'merge' });
  }
}
