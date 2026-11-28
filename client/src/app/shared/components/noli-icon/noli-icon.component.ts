import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { BrandingService } from '../../../core/services/branding.service';

@Component({
  selector: 'app-noli-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" [attr.stroke-width]="nana ? 1.4 : 1.55" [class.even-stroke]="nana" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      @if (nana) {
        <!-- Nana: thin, geometric line icons without decorative details. -->
        @switch (name()) {
          @case ('bag') { <path d="M5 8h14v12H5z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/> }
          @case ('heart') { <path [attr.fill]="filled() ? 'currentColor' : 'none'" d="M12 19.5 4.6 12.3a4.2 4.2 0 0 1 6-6L12 7.7l1.4-1.4a4.2 4.2 0 0 1 6 6Z"/> }
          @case ('search') { <circle cx="11" cy="11" r="6.5"/><path d="m15.8 15.8 3.7 3.7"/> }
          @case ('user') { <circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/> }
          @case ('menu') { <path d="M4 8h16M4 16h16"/> }
          @case ('close') { <path d="m6 6 12 12M6 18 18 6"/> }
          @case ('up') { <path d="m7 11 5-5 5 5M12 6v13"/> }
          @case ('plus') { <path d="M12 5v14M5 12h14"/> }
          @case ('minus') { <path d="M5 12h14"/> }
          @case ('truck') { <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.5"/><circle cx="17" cy="17.5" r="1.5"/> }
          @case ('gift') { <path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1"/> }
          @case ('shield') { <path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6Z"/><path d="m9 12 2 2 4-4"/> }
          @case ('filter') { <path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/> }
          @case ('grid') { <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/> }
          @case ('store') { <path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 12v8h13v-8M10 20v-4.5h4V20"/> }
          @case ('leaf') { <path d="M12 3.5c5 3.6 6.2 10 0 17-6.2-7-5-13.4 0-17Z"/><path d="M12 6v16.5"/> }
          @case ('chevron-left') { <path d="m14.5 5.5-6.5 6.5 6.5 6.5"/> }
          @case ('chevron-right') { <path d="m9.5 5.5 6.5 6.5-6.5 6.5"/> }
          @case ('trash') { <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/><path d="M10.5 11v5.5M13.5 11v5.5"/> }
          @case ('orders') { <path d="M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z"/><path d="M9 8.5h6M9 12h6M9 15.5h3"/> }
          @case ('logout') { <path d="M10 4.5H5.5v15H10"/><path d="M14 8l4 4-4 4M18 12H9"/> }
          @case ('login') { <path d="M14 4.5h4.5v15H14"/><path d="M9 8l4 4-4 4M13 12H4"/> }
          @case ('user-plus') { <circle cx="10" cy="8.5" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M15.5 11h6"/> }
          @case ('globe') { <circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5s1.1-5.9 3.6-8.5z"/> }
          @case ('chart') { <path d="M4 20h16M7 16.5V11M12 16.5V6.5M17 16.5v-4"/> }
          @case ('doc') { <path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4M9.5 12.5h5M9.5 16h5"/> }
          @case ('step-order') { <path d="M5.5 8h13l-1.2 12H6.7z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/> }
          @case ('step-print') { <rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M3.5 7.5h17"/><path d="M10.5 7.5h3L12 10z"/><path d="M9 16.8h6M9.5 14.8h5M10.2 12.8h3.6"/><path d="M6 18.8h12"/> }
          @case ('step-pack') { <path d="M3.5 8.2 12 4l8.5 4.2v8.6L12 21l-8.5-4.2z"/><path d="M3.5 8.2 12 12.4l8.5-4.2M12 12.4V21"/><path d="m7.8 6.1 8.4 4.2"/> }
          @case ('step-home') { <path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5.5h4V20"/> }
          @default { <path d="M4 12h15m-4-4 4 4-4 4"/> }
        }
      } @else {
      @switch (name()) {
        @case ('bag') { <path d="M6 7.5h12l1 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/><path d="M9.5 13.5c.7 1.2 1.5 1.7 2.5 1.7s1.8-.5 2.5-1.7"/> }
        @case ('heart') { <path [attr.fill]="filled() ? 'currentColor' : 'none'" d="M12 20s-7.5-4.5-8.8-9C1.5 5.2 8.6 2.7 12 7c3.4-4.3 10.5-1.8 8.8 4C19.5 15.5 12 20 12 20Z"/> }
        @case ('search') { <circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/> }
        @case ('user') { <circle cx="12" cy="8" r="3.5"/><path d="M4.5 20v-1.5a7.5 7.5 0 0 1 15 0V20"/><path d="M7 20h10"/> }
        @case ('menu') { <path d="M4 7h16M4 12h13M4 17h16"/> }
        @case ('close') { <path d="m6 6 12 12M6 18 18 6"/> }
        @case ('sparkle') { <path d="m12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6Z"/> }
        @case ('up') { <path d="m7 13 5-5 5 5M12 8v12"/><path d="m4 5 1-2 1 2m12 0 1-2 1 2"/> }
        @case ('leaf') { <path d="M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16Z"/><path d="M4 20 16 8"/> }
        @default { <path d="m5 12h14m-5-5 5 5-5 5"/> }
      }
      }
    </svg>`,
  styles: `:host { display: inline-flex; width: 1.4rem; height: 1.4rem; flex-shrink: 0; vertical-align: middle; } svg { display: block; width: 100%; height: 100%; overflow: visible; }
    /* Nana: the same 1.4px line at every icon size (16px, 20px, 24px), matching the icon font weight. */
    svg.even-stroke * { vector-effect: non-scaling-stroke; }`
})
export class NoliIconComponent {
  protected readonly nana = inject(BrandingService).isNana();
  name = input('sparkle');
  filled = input(false);
}
