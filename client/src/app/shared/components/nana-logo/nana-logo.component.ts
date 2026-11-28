import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextLogoId = 0;

// The Nana leaf (a leaf built from 3D print layer lines) and the Playfair wordmark.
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
  // Each logo on the page needs its own clip path ids.
  private readonly id = nextLogoId++;
  readonly leafClip = `nana-leaf-${this.id}`;
  readonly halfClip = `nana-leaf-half-${this.id}`;
  // Level print layers every 2.8 units down the leaf.
  readonly layers = Array.from({ length: 17 }, (_, i) => +(6 + i * 2.8).toFixed(1));
}
