import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, inject } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';

/**
 * One icon library for every theme: Material Symbols Rounded (variable font).
 * Outline is the default; glyphs that represent a "full" state (rating star, saved heart,
 * colour dot) switch to the filled axis so they still read correctly.
 */
const FILLED_GLYPHS = new Set(['star', 'star_half', 'favorite', 'circle', 'bookmark', 'radio_button_checked']);

@Injectable({ providedIn: 'root' })
export class IconSystemService {
  private readonly registry = inject(MatIconRegistry);
  private readonly zone = inject(NgZone);
  private readonly document = inject(DOCUMENT);

  init(): void {
    this.registry.setDefaultFontSetClass('material-symbols-rounded', 'mat-ligature-font');
    const root = this.document.body;
    if (!root || typeof MutationObserver === 'undefined') return;

    this.zone.runOutsideAngular(() => {
      const sync = (el: Element) => {
        const filled = FILLED_GLYPHS.has((el.textContent ?? '').trim());
        if (el.classList.contains('icon-fill') !== filled) el.classList.toggle('icon-fill', filled);
      };
      const scan = (node: Node) => {
        if (!(node instanceof Element)) return;
        if (node.localName === 'mat-icon') sync(node);
        node.querySelectorAll('mat-icon').forEach(sync);
      };
      scan(root);
      new MutationObserver(records => {
        for (const record of records) {
          const target = record.target instanceof Element ? record.target : record.target.parentElement;
          const icon = target?.closest('mat-icon');
          if (icon) { sync(icon); continue; }
          record.addedNodes.forEach(scan);
        }
      }).observe(root, { childList: true, subtree: true, characterData: true });
    });
  }
}
