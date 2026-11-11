# Nana storefront

Nana is a fourth appearance alongside the original Web Shop, Noli and Lumen. Administrators select it under **Administration → Theme settings → Storefront appearance**, then save. The server persists `StorefrontBrand=nana`; visitors receive it on their next page load. Writes still require the Admin role.

## Design

The supplied Nana brand board and card system guide the theme: white, neutral, soft and quiet, with as little text as possible so the product images carry the page.

- **Palette:** white, ivory `#f8f6f3`, cream `#f5ece2`, taupe `#ddd2ca`, brown `#6b5a4e` for the logo and accents, and a soft ink `#4a4541` for text. A warm dark variant follows the existing light/dark setting.
- **Typography:** Playfair Display (italic) for headings, Montserrat for body text. Buttons use sentence case, not uppercase.
- **Logo and icons:** the line-drawn vase emblem and wordmark are a vector component (`app-nana-logo`). Nana draws its own thin 1.1-stroke line icons (bag, heart, search, account, menu, filter, delivery, gift and shield) through the shared `app-noli-icon` component. Remaining Material icons use the outlined set.
- **Square corners:** `_nana.scss` sets `border-radius: 0` on every element inside Tailwind's utilities layer. Radio buttons, badges, switches and ripples stay round.
- **Transparent buttons:** every button is transparent with a hairline taupe border. Hover darkens only the border.
- **Soft cards:** gallery pieces, product images and benefit cards share a warm off-white gradient, a white hairline edge and a diffuse shadow (`--nana-card*` tokens). Photographs use `mix-blend-mode: multiply` so their light backgrounds melt into the card. The header is translucent with a blur.

## Pages

- **Home:** hero (title and one button), then a gallery of every Nana product. Each piece shows only its image and one translucent "Add to bag" button. On devices with a mouse the button appears on hover; on touch screens it is always visible. Below the gallery are three benefit cards (delivery, gift-ready packaging, secure checkout) and the packaging photographs.
- **Shop:** title only, then the filter behind a quiet "Filter +" toggle on desktop. Phones use the filter bar's own compact drawer button. Cards show the image, name, price and a transparent add-to-bag button; type, brand, rating and description are hidden. The product type remains in product details and in the filter.
- **Header:** the product types of the pieces Nana shows, plus search, favourites, account and bag icons.
- **Story page:** the original Web Shop about page with Nana styling.

## Catalog and test data

Noli demo records (brand `noli`) do not fit the Nana look. The Nana storefront excludes them on the home page, shop, filter options and header navigation through `features/nana/nana-catalog.ts` (`Brand NotEqual noli`). Nothing is deleted; Noli still shows them. The backend ignores filters sent with `defaultFilter: true`, so this filter is sent as a normal filter.

`Infrastructure/Data/NanaCatalogSeed.cs` adds a local test catalog when `NanaDemo:SeedCatalog=true` (set by `scripts/Start-NoliLocal.ps1`). It is additive and idempotent: it creates the types Lampe, Vaze, Dekoracije, Ornamenti and Svijećnjaci if missing and ten Nana products once, and never edits existing products or site settings. Product photographs in `client/public/brand/nana/products/` and the editorial images in `client/public/brand/nana/` are cropped from the supplied brand board.

## Implementation

- `BrandingService` recognizes `nana` (`isNana()`); customization is stored separately under `nana-theme-config`. Nana uses the shared studio layout (`data-studio`) and the studio product card, product details and checkout templates through `usesStudioLayout()`.
- Components: `layout/nana-header`, `layout/nana-footer`, `features/nana/nana-home`, `shared/components/nana-logo`.
- Serbian and English text lives under the `NANA` key in `client/src/assets/i18n/`.
- Payment methods follow the administrator's configuration.

## Rollback

Switch to another appearance in the same administrator control. No rebuild or database rollback is required. Reverting the Nana commit removes the theme from the code; a stored `StorefrontBrand=nana` then falls back to the original Web Shop. Seeded Nana products remain until removed in the catalog administration.
