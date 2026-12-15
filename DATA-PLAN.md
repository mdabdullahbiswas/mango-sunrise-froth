# Data Plan

## Context provenance
- `https://www.facebook.com/share/r/1A6exrNUJK/ এমন একটা ফুল ফাংশনাল 100% প্রিমিয়াম একটা সাইট বানিয়েদাও` (verbatim user request; build a fully functional premium site like the linked reel)
- `Reel shows bright yellow Mango Sunrise Froth beverage site, oversized MANGO typography, drink image, $6.50. Build full functional premium: hero, flavors/menu, product detail, size/sugar/ice customize, cart, checkout/order saved, favorites, search/filter, reviews, locations, animations smooth mobile. Bengali/English toggle preferred.` (parent-agent handoff describing the reel; defines scope, hero price anchor $6.50, and BN/EN toggle)
- No external context applied beyond the reel description; menu items, prices, locations and reviews copy are the shop's own catalog content created for this fictional storefront, with user-submitted orders/reviews/favorites stored as real user data.

## Tested sources
### Image search — mango drinks (build-time assets, downloaded into client/src/assets and imported; never hotlinked)
**Used by**: client build (static imports)
**Test command**: `/opt/hatch/bin/image-search "mango smoothie drink glass yellow" --max-results 8` plus queries `mango lassi drink`, `mango juice tropical beverage`, `mango coconut smoothie drink`, `mango passion fruit drink bubble tea`
**Sample output**: results with media_url + descriptions, e.g. tall glass of bright yellow mango smoothie topped with diced mango (pinimg), mango shake on bright yellow background (cloudfront), mango lassi glasses with mint (loveandotherspices)
**Processing**: pick one distinct real photo per menu item + hero; preflight each with curl HEAD (Referer header) and download bytes into owned assets; reject any non-2xx/non-image.

Preflight evidence (all HTTP 200, image/jpeg or image/png, checked 2026-12-11):
- Hero / Sunrise Froth alt: https://i.pinimg.com/originals/45/0e/76/450e76ce147e815d237fc802fb696e99.jpg — 200 image/jpeg, downloaded 1024x1024 — ACCEPT (hero drink)
- Yellow-studio mango shake: https://d3pjt1af33nqn0.cloudfront.net/product_image/1001000-1_grid_menu_low_1.jpg — 200 image/jpeg, 600x600 — ACCEPT (matches reel's yellow background)
- Mango lassi group: https://www.loveandotherspices.com/wp-content/uploads/2023/07/mango-lassi-recipe-featured.jpg — 200 image/jpeg — ACCEPT
- Mango coconut smoothie: https://www.healthyeatingguru.com/wp-content/uploads/2024/02/Mango-Coconut-Milk-Smoothie.jpg — 200 image/jpeg — ACCEPT
- Mango smoothie close-up: https://plabcurlove.com/wp-content/uploads/2024/12/22R-.jpg — 200 image/jpeg — ACCEPT
- Mango lassi tall: https://myheartbeets.com/wp-content/uploads/2021/04/best-mango-lassi-683x1024.jpg — 200 image/jpeg — ACCEPT
- Mango juice with mangoes: https://yummy-app.com/upload/1701601066-Mango-juice.jpg — 200 image/jpeg — ACCEPT
- Coconut mango ribbed glass: https://lazyapron.com/wp-content/uploads/2024/12/Mango-and-Coconut-Smoothie-2-683x1024.jpg — 200 image/jpeg — ACCEPT
- Mango lassi menu shot: https://tb-static.uber.com/prod/image-proc/processed_images/9a9373de58834a9023d5766f4c1e47e1/d03e52b3c8af19d8fa8222e23efd9cfa.jpeg — 200 image/jpeg — ACCEPT
- Mango smoothie with straw + scored mango: https://dmxth3fhxofea.cloudfront.net/Gallery/60e66ca0-35bc-4f05-96c4-5038df0f9939.png — 200 image/png — ACCEPT

## Edits (2026-12-11)
- **Bengali typography**: Google Fonts now also loads Noto Serif Bengali (500–800) + Tiro Bangla. In BN mode (`lang="bn"` on the app root) display headings switch to the Noto Serif Bengali / Tiro Bangla serif stack with 1.45 line-height (hero wordmark keeps Bricolage via `.keep-latin`), body copy gets 1.8–1.85 line-height in Hind Siliguri, and review/about/legal prose uses `.font-bn-serif`. All BN/EN copy reviewed and polished to professional wording.
- **Dark/light mode**: header toggle, persisted in localStorage `msf-theme`, first visit follows `prefers-color-scheme`. Dark palette is CSS-variable based (`.theme-dark` on `<html>`) plus overrides for the hard-coded utility colors; the three.js hero receives a `dark` prop and re-lights (exposure 1.18, environment 0.9, stronger rim, lighter podium).
- **Taka pricing**: all prices converted from USD to realistic Dhaka taka — drinks ৳120–৳220, Large +৳60, delivery ৳40, free delivery at ৳800+ (cart shows a progress hint). `money()` renders `৳` with en-IN grouping. Hero badge now ৳220.
- **Professional essentials**: About + delivery-info/contact card, Offers & Mango Club section (club points derived from saved orders: 1 pt per ৳10), order tracking (order-number lookup + per-order status stepper driven by the stored order status), FAQ accordion (5 Q&As per language, shop's own policies), Privacy/Terms modal, expanded footer (nav, contact, payment chips, legal links). Payment methods now Cash on Delivery / bKash / Nagad / Card — `createOrder` zod enum extended with "Nagad" (text column, no migration). Contact email hello@mangosunrisefroth.com is the shop's own catalog contact, consistent with the existing fictional locations/phones.

## Long-term data behavior
- **3D hero (edit, 2026-12-11)**: User asked for "premium 3D like the reel". The hero now renders a real-time three.js scene (npm `three` + `@types/three`, installed via the artifact dependency tool): a modeled mango drink — lathe-turned transmission glass, lathe juice, froth puffs, striped tube straw, mango slice fan, mint leaves, orbiting mango cubes, rising bubble points — on a podium with gold ring, RoomEnvironment reflections, key/fill/rim lights. It floats, auto-rotates, and tilts toward the pointer; rendering pauses off-screen/hidden tab, DPR capped at 2, reduced-motion slows it, and any WebGL failure falls back to the previous hero photo. Around it: scroll parallax layers in the hero, pulsing halo rings, pointer-tracked 3D tilt on menu cards, and IntersectionObserver scroll-reveal on sections/cards. No server/data changes; all shop actions unchanged.
- **Refresh policy**: No external live data; menu catalog is static shop content in code. Orders, favorites and reviews persist in ctx.db via actions and are read fresh on load — no scheduled refresh.
- **Growth**: Orders/reviews append rows; favorites toggle per product id. Cart itself is client state until checkout saves an order.
- **Ordering**: Menu by curated order; orders and reviews newest first.
- **Time semantics**: Order/review created_at stored as timestamp_ms, rendered viewer-local.

## Rejected approaches
- **Tried**: Hotlinking image-search CDN/media URLs directly
  **Why rejected**: Expiring/signed CDN URLs break from the published origin; bytes are downloaded into client/src/assets and imported instead.
- **Tried**: Generated illustration for the hero drink
  **Why rejected**: The drink is a real product; real food photography matches the reel and reads as premium.
- **Professional pass (edit, 2026-12-15)**: copy trimmed across hero/menu/about/offers/FAQ/legal in both BN and EN; every icon now carries its real-world colour (heart red, leaf green, snowflake/droplets blue, phone green, pin red, clock blue) and payment methods use true brand colours (bKash #E2136E, Nagad #EE4023, Card navy, Cash green) in checkout and footer; WhatsApp deep link (wa.me) added beside call/email. New: menu sorting (popular/price/rating), promo codes in cart (MANGO10 = 10% off, FROTH50 = ৳50 off ৳500+), cart persisted in localStorage, reorder from past orders, copy-address buttons, back-to-top, Escape-to-close + scroll lock on sheets, dairy/dairy-free chips per drink, delivery-time slot at checkout. `createOrder` now accepts `deliveryFee` + `discount` so the saved order total matches the checkout total exactly (no schema migration; total column unchanged).
