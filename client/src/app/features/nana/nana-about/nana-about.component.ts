import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SiteConfigService } from '../../../core/services/site-config.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';

// A short, quiet story page: one image, a few lines and the way back to the pieces.
@Component({
  selector: 'app-nana-about',
  imports: [RouterLink, TranslatePipe, NoliIconComponent],
  templateUrl: './nana-about.component.html',
  styleUrl: './nana-about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NanaAboutComponent {
  readonly config = inject(SiteConfigService).siteConfig;
}
