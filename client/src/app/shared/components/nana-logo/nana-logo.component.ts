import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Shared artwork for Kreativni svijet. The existing selector keeps storefront integration intact.
@Component({
  selector: 'app-nana-logo',
  templateUrl: './nana-logo.component.html',
  styleUrl: './nana-logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.stacked]': 'stacked()', '[class.icon-only]': 'iconOnly()' },
})
export class NanaLogoComponent {
  readonly stacked = input(false);
  readonly iconOnly = input(false);
}
