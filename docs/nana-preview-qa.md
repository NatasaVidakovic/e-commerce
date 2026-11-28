# Nana local catalogue QA — 2026-11-27

## Update — 27.11.2026, evening

The storefront now holds 98 active products (106 catalogue records). Seven figurines without a function were archived at the owner's request: Polarni medvjed, Mali meda, Flusso skulptura, Jelen, Orašar, Meda s kapom and Anđeo svijećnjak. Lebdeća svijeća, Minimalističke jaslice, Mačka koja zijeva and Leptir s imenom stay withdrawn through `RejectedNames`. 26 single-colour MakerWorld pieces were added (wall planters, kitchen and bathroom, trays, candle holders, organisers), and Zidna saksija moved to the new Zidne saksije category. `production/nana/catalog.json` holds the same records, so `update_outputs.py` regenerates the identical seed.

The homepage no longer has size groups: one gallery in natural category order. The about page and the photo strip under the gallery use real photographs of printed pieces.

- `dotnet test`: 74 passed.
- Angular production build passes with no budget warning (the shop skeleton styles were compacted).
- Layout checked at 375px, 768px and 1024px on home, shop, about and a product page: no horizontal overflow; 98 pieces, 4 / 3 / 2 columns.

## Earlier state

The storefront contains 79 active products from the restored collection. Only Rebrasta klizna kutija (ID 158) is withdrawn from that collection. Figurines rejected before this restoration remain archived as before. Existing product IDs, prior prices, descriptions, colours, original primary images and galleries are preserved. Stock for reactivated products is restored from the pre-change snapshot; later stock changes are not overwritten on subsequent starts.

The homepage has three editorial size groups, in this order: large forms (24), medium pieces (32), and small details (23). Items retain their curated descending visual order within each group. This is visual ordering rather than a statement of measured dimensions. The previous hero, packaging photographs and about-page layout are restored.

Catalogue visibility follows the owner's selection independently of local model-download status. The existing seven model packages in Downloads remain intact; their catalogue status labels are corrected. Product 158 remains archived and its public detail/image-gallery routes return HTTP 404.

## Validation

- dotnet test API.Tests/API.Tests.csproj --no-restore -v minimal: 73 passed, including stable reactivation of product IDs/stock, idempotent seeding, and continued withdrawal of the single rejected item.
- Angular production build passed. The existing shop SCSS budget warning remains (23 bytes).
- python production/nana/verify_preview.py checks all 79 primary images and product pages, categories, pagination, search, price sorting, restored IDs/stock, and the archived route for product 158.
- The seven selected downloaded STL files retain their original SHA-256 hashes.
- The opt-in development seed updates the local NoliLocal database without schema changes or hard product deletion.

The pre-change snapshot remains in .local/catalog-research/before-print-audit.json and production/nana/archive/catalog-before-print-audit-2026-11-27.json. Restored source assets are retained in the private archive as well as the public image directory.
