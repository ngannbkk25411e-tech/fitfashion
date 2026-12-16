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
- Virtual Try-On uses a Three.js viewer for the eight female mannequin presets, captures the mannequin canvas as a 3:4 PNG, and sends it together with the selected 2D product image to the public Hugging Face Space `levihsu/OOTDiffusion` through `@gradio/client`. The app uses the Space's full-body `/process_dc` endpoint for upper-body, lower-body, and dress categories. The generated 2D result is shown in the fitting room; garments are not overlaid as 3D meshes.
- The Hugging Face Space is public, so no Hugging Face token is placed in browser code. Its ZeroGPU capacity and daily free quota are shared/limited; requests can queue or be temporarily unavailable. This is not an unlimited or guaranteed free inference service.
- OOTDiffusion's Space/model is licensed `CC BY-NC-SA 4.0`; obtain appropriate permission before commercial use.
- Body measurements are saved in the visitor’s browser local storage and used to recommend a mannequin preset; they are not sent to a database.
- Product prices, sizes, and detailed descriptions have not been supplied and are therefore not invented.
