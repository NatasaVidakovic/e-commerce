import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SiteConfigService } from '../../../core/services/site-config.service';
import { NoliIconComponent } from '../../../shared/components/noli-icon/noli-icon.component';

// A short, quiet story page built from real photographs of printed pieces.
@Component({
  selector: 'app-nana-about',
  imports: [RouterLink, TranslatePipe, NoliIconComponent],
  templateUrl: './nana-about.component.html',
  styleUrl: './nana-about.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NanaAboutComponent {
  readonly config = inject(SiteConfigService).siteConfig;

  readonly steps = [
    { image: '/brand/nana/story/story-print.jpg', alt: 'NANA.STORY_PRINT_ALT', title: 'NANA.STORY_PRINT', text: 'NANA.STORY_PRINT_TEXT' },
    { image: '/brand/nana/story/story-simple.jpg', alt: 'NANA.STORY_SIMPLE_ALT', title: 'NANA.STORY_SIMPLE', text: 'NANA.STORY_SIMPLE_TEXT' },
    { image: '/brand/nana/story/story-wall.jpg', alt: 'NANA.STORY_WALL_ALT', title: 'NANA.STORY_HOME', text: 'NANA.STORY_HOME_TEXT' },
  ];
}
