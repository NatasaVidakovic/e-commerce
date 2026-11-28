import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { TranslatePipe } from '@ngx-translate/core';
import { HeaderComponent } from '../header/header.component';
import { NanaLogoComponent } from '../../shared/components/nana-logo/nana-logo.component';
import { NoliIconComponent } from '../../shared/components/noli-icon/noli-icon.component';

@Component({
  selector: 'app-nana-header',
  imports: [RouterLink, RouterLinkActive, MatMenuModule, MatIconModule, MatBadgeModule, TranslatePipe, NanaLogoComponent, NoliIconComponent],
  templateUrl: './nana-header.component.html',
  styleUrl: './nana-header.component.scss',
  host: {
    '(window:scroll)': 'onScroll()',
    '(window:keydown.escape)': 'closeMobileMenu()',
  },
})
export class NanaHeaderComponent extends HeaderComponent {
  readonly scrolled = signal(false);

  onScroll(): void {
    this.scrolled.set(window.scrollY > 8);
  }
}
