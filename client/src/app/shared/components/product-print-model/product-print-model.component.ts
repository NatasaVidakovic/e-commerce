import { Component, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';
import { AccountService } from '../../../core/services/account.service';
import { ShopService } from '../../../core/services/shop.service';
import { ProductPrintModel } from '../../models/product-print-model';

@Component({
  selector: 'app-product-print-model',
  imports: [TranslatePipe],
  template: `
    @if (account.isAdmin()) {
      @if (model(); as reference) {
        <p><a [href]="reference.sourceUrl" target="_blank" rel="noopener noreferrer">{{ 'NANA.PRINT_MODEL' | translate }}</a></p>
        @if (reference.license.startsWith('https://creativecommons.org/')) {
          <a [href]="reference.license" target="_blank" rel="noopener noreferrer">Creative Commons</a>
        }
      } @else {
        <button type="button" class="nana-button" (click)="loadModel()" [disabled]="loading()">
          {{ (loading() ? 'COMMON.LOADING' : 'NANA.PRINT_MODEL') | translate }}
        </button>
        @if (error()) { <p role="alert">{{ 'NANA.PRINT_MODEL_UNAVAILABLE' | translate }}</p> }
      }
    }
  `,
  styles: `:host { display: block; margin-block: 12px; } a { text-decoration: underline; text-underline-offset: 3px; }`,
})
export class ProductPrintModelComponent {
  readonly productId = input.required<number>();
  readonly account = inject(AccountService);
  private readonly shop = inject(ShopService);
  private readonly destroyRef = inject(DestroyRef);
  readonly model = signal<ProductPrintModel | null>(null);
  readonly loading = signal(false);
  readonly error = signal(false);

  constructor() {
    effect(() => {
      this.productId();
      this.account.isAdmin();
      this.model.set(null);
      this.loading.set(false);
      this.error.set(false);
    });
  }

  loadModel(): void {
    if (!this.account.isAdmin() || this.loading()) return;
    const id = this.productId();
    this.loading.set(true);
    this.error.set(false);
    this.shop.getProductPrintModel(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: model => {
        if (this.productId() !== id || !this.account.isAdmin()) return;
        this.loading.set(false);
        this.model.set(model);
      },
      error: () => {
        if (this.productId() !== id || !this.account.isAdmin()) return;
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }
}
