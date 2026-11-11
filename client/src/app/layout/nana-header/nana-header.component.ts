import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { TranslatePipe } from '@ngx-translate/core';
import { HeaderComponent } from '../header/header.component';
import { NanaLogoComponent } from '../../shared/components/nana-logo/nana-logo.component';
import { ShopService } from '../../core/services/shop.service';
import { CatalogTextPipe } from '../../shared/pipes/catalog-text-pipe';
import { NoliIconComponent } from '../../shared/components/noli-icon/noli-icon.component';
import { loadNanaCatalog } from '../../features/nana/nana-catalog';

@Component({
  selector: 'app-nana-header',
  imports: [RouterLink, RouterLinkActive, MatMenuModule, MatIconModule, MatBadgeModule, TranslatePipe, NanaLogoComponent, CatalogTextPipe, NoliIconComponent],
  templateUrl: './nana-header.component.html',
  styleUrl: './nana-header.component.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:keydown.escape)': 'closeMobileMenu()',
  },
})
export class NanaHeaderComponent extends HeaderComponent {
  private readonly shop = inject(ShopService);
  readonly scrolled = signal(false);
  // The navigation lists the real product types of the pieces Nana shows.
  readonly types = signal<string[]>([]);

  override ngOnInit(): void {
    super.ngOnInit();
    loadNanaCatalog(this.shop).subscribe({
      next: ({ types }) => this.types.set(types.slice(0, 6)),
      error: () => this.types.set([]),
    });
  }

  onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
