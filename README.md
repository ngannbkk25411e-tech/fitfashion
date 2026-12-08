# Fitfashion — Fashion E-commerce Starter

A responsive Next.js App Router starter based on the supplied Fitfashion reference screens. The UI is English-only and uses a navy, blush-pink, and ivory palette with editorial serif headings.

## Included

- Homepage, Shop, Our Story, Virtual Try-On, Measurements, Account, Wishlist, Cart, Checkout, and Policies pages.
- Responsive navigation and shared footer.
- Client-side cart and wishlist state persisted in local storage.
- Search form and shop category/filter UI scaffolding.
- Empty product catalogue by design. Add product records in `lib/products.ts` when product details and images are ready.
- Supabase client scaffold in `lib/supabase.ts`.

## Run locally

1. Use Node.js 20.9 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in your Supabase project URL and anon key when the project is ready.
4. Run `npm run dev` and open `http://localhost:3000`.

## Current limitations

- Checkout is a front-end demo. It does not create real orders or process payments.
- The account page is a UI scaffold; Supabase Auth is not wired up yet.
- Virtual Try-On is a coming-soon concept page, not a functioning 3D fitting engine.
- The measurement form does not persist data to a database.
- No product photos or fabricated product listings are included.

## Next integration steps

1. Create a dedicated Supabase project and add the environment variables.
2. Define product, category, profiles, addresses, carts, orders, and order_items tables.
3. Connect Supabase Auth, the product catalogue, checkout/order creation, and admin product management.
4. Configure a real payment provider and shipping rules before accepting live orders.
5. Link this repository to Vercel for preview and production deployments.
