# Fitfashion — Fashion E-commerce Starter

A responsive Next.js storefront built around the supplied Fitfashion design references. The interface is English-only, with a navy, blush-pink, and ivory palette.

## Product catalogue

The first catalogue upload contains 28 product images across Women, Men, Girls, and Boys collections. The 28 supplied product images are optimized into three WebP image atlases in `public/products/` and mapped individually in the catalogue. Product names and collection labels are displayed in English. Prices, sizes, and detailed descriptions remain intentionally unfilled until confirmed.

## Included

- Homepage with featured product cards.
- Browsable product catalogue with collection filters, type filters, search, and sorting.
- Individual product detail pages and wishlist interactions.
- Our Story, Virtual Try-On, Measurements, Account, Cart, Checkout, and Policies pages.
- Responsive navigation and shared footer.
- Client-side cart and wishlist state persisted in local storage.
- Supabase client scaffold in `lib/supabase.ts`.

## Run locally

1. Use Node.js 20.9 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and add Supabase project credentials when the project is ready.
4. Run `npm run dev` and open `http://localhost:3000`.

## Current limitations

- Checkout is a front-end demo; it does not create real orders or process payments.
- Authentication is not connected to Supabase Auth yet.
- Virtual Try-On uses a Three.js viewer for the eight female mannequin presets, captures the mannequin canvas as a 3:4 PNG, and submits that image with the selected 2D product image to IDM-VTON on Replicate. The generated 2D result is shown in the fitting room; garments are no longer overlaid as 3D meshes.
- Set `REPLICATE_API_TOKEN` in `.env.local` and in the Vercel project environment before using AI try-on. The token is read only by the server API route and is never exposed to the browser.
- The pinned `cuuupid/idm-vton` model is listed by Replicate as non-commercial use only. This integration is suitable for a prototype/demo unless separate commercial permission is obtained.
- Body measurements are saved in the visitor’s browser local storage and used to recommend a mannequin preset; they are not sent to a database.
- Product prices, sizes, and detailed descriptions have not been supplied and are therefore not invented.
