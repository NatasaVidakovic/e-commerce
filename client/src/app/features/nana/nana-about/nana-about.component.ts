import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SiteConfigService } from '../../../core/services/site-config.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';
import { NanaLogoComponent } from '../../../shared/components/nana-logo/nana-logo.component';

// The story page: who Nana is in one sentence, then the four steps from order to door.
@Component({
  selector: 'app-nana-about',
  imports: [RouterLink, TranslatePipe, NoliIconComponent, NanaLogoComponent],
  templateUrl: './nana-about.component.html',
  styleUrl: './nana-about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NanaAboutComponent {
  readonly config = inject(SiteConfigService).siteConfig;

  // Photographs of real prints with a white background. Shape sets the frame: square, tall or wide.
  readonly polaroids = [
    { image: '/brand/nana/products/decor/zephyr-vaza-2.jpg', name: 'Zephyr vaza', caption: 'Zephyr vaza', shape: 'tall' },
    { image: '/brand/nana/products/decor/geometrijska-saksija-1.jpg', name: 'Geometrijske saksije', caption: 'Saksije', shape: 'square' },
    { image: '/brand/nana/products/decor/kutija-uzorak-1.jpg', name: 'Kutija s uzorkom', caption: 'Kutija s uzorkom', shape: 'wide' },
    { image: '/brand/nana/products/decor/zidna-saksija-plitica-2.jpg', name: 'Zidna saksija s pliticom', caption: 'Zidna saksija', shape: 'tall' },
    { image: '/brand/nana/products/decor/maca-stalak-telefon-1.jpg', name: 'Maca stalak za telefon', caption: 'Stalak za telefon', shape: 'square' },
    { image: '/brand/nana/products/decor/polica-kljucevi-2.jpg', name: 'Polica s kukicama za ključeve', caption: 'Polica za ključeve', shape: 'wide' },
  ];

  readonly steps = [
    { icon: 'step-order', label: 'NANA.STEP_ORDER', text: 'NANA.STEP_ORDER_TEXT' },
    { icon: 'step-print', label: 'NANA.STEP_MAKE', text: 'NANA.STEP_MAKE_TEXT' },
    { icon: 'step-pack', label: 'NANA.STEP_PACK', text: 'NANA.STEP_PACK_TEXT' },
    { icon: 'step-home', label: 'NANA.STEP_DOOR', text: 'NANA.STEP_DOOR_TEXT' },
  ];
}
