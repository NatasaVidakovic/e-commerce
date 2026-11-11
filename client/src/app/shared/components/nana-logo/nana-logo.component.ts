import { ChangeDetectionStrategy, Component, input } from '@angular/core';

// Line-drawn vase emblem and Playfair wordmark from the Nana brand board.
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
