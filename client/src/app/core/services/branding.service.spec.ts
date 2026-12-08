import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { BrandingService } from './branding.service';

describe('Optional Noli branding', () => {
  function create(brand?: string) {
    const doc = document.implementation.createHTMLDocument('Web Shop | Online Store');
    doc.head.insertAdjacentHTML('beforeend', '<link rel="icon" href="favicon.ico"><meta name="description" content="Online store">');
    if (brand) doc.documentElement.dataset['brand'] = brand;
    TestBed.configureTestingModule({providers: [{provide: DOCUMENT, useValue: doc}]});
    const service = TestBed.inject(BrandingService);
    service.initialize(brand);
    return {doc, service};
  }

  for (const brand of [undefined, 'unknown']) {
    it(`uses the Nana storefront for ${brand || 'missing'} configuration`, () => {
      const {doc, service} = create(brand);
      expect(service.isNana()).toBeTrue();
      expect(service.isNoli()).toBeFalse();
      expect(service.storageKey).toBe('nana-theme-config');
      expect(doc.title).toContain('Kreativni svijet');
      expect(doc.documentElement.dataset['brand']).toBe('nana');
    });
  }
  it('uses the original application, with its own metadata, when it is selected', () => {
    const {doc, service} = create('default');
    doc.title = 'Nana | 3D printani predmeti za dom';
    service.initialize('default');
    expect(service.isNana()).toBeFalse();
    expect(service.storageKey).toBe('app-theme-config');
    expect(doc.title).toBe('Web Shop | Online Store');
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('favicon.ico');
    expect(doc.querySelectorAll('link[rel="stylesheet"]').length).toBe(0);
    expect(doc.documentElement.dataset['brand']).toBe('default');
  });
  it('enables Noli metadata, assets and separate theme storage only when selected', () => {
    const {doc, service} = create('noli');
    expect(service.isNoli()).toBeTrue();
    expect(service.storageKey).toBe('noli-theme-config');
    expect(doc.title).toContain('noli');
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/brand/noli-mascot.png');
    expect(doc.querySelectorAll('link[rel="stylesheet"]').length).toBe(1); // fonts only; icons come from the shared Material Symbols font in index.html
  });
  it('does not trust a locally edited document attribute as the saved brand', () => {
    const {doc, service} = create('default');
    doc.documentElement.dataset['brand'] = 'noli';
    expect(service.isNoli()).toBeFalse();
    expect(service.activeBrand()).toBe('default');
  });
  it('enables Lumen with its own typography, metadata and isolated theme storage', () => {
    const {doc, service} = create('lumen');
    expect(service.isLumen()).toBeTrue();
    expect(service.isNoli()).toBeFalse();
    expect(service.usesStudioLayout()).toBeTrue();
    expect(service.storageKey).toBe('lumen-theme-config');
    expect(doc.title).toContain('LUMEN');
    expect(doc.documentElement.hasAttribute('data-studio')).toBeTrue();
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/brand/lumen/favicon.svg');
    expect(doc.querySelector('link[rel="stylesheet"]')?.getAttribute('href')).toContain('Fraunces');
    expect(doc.head.innerHTML).not.toContain('noli-mascot');
  });
  it('enables Kreativni svijet with its own typography, favicon and isolated theme storage', () => {
    const {doc, service} = create('nana');
    expect(service.isNana()).toBeTrue();
    expect(service.isLumen()).toBeFalse();
    expect(service.usesStudioLayout()).toBeTrue();
    expect(service.storageKey).toBe('nana-theme-config');
    expect(doc.title).toContain('Kreativni svijet');
    expect(doc.documentElement.dataset['brand']).toBe('nana');
    expect(doc.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe('/brand/kreativni-svijet/KS_znak.png');
    expect(doc.querySelector('link[rel="stylesheet"]')?.getAttribute('href')).toContain('Delius');
  });
});
