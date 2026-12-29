# ELSAADANY — QR Digital Business Card

A premium, responsive black-and-gold landing page for a mobile store. Built with plain HTML, CSS, and JavaScript.

## Quick start
1. Open `config.js`.
2. Add your store's phone, WhatsApp, Instagram, Facebook, TikTok, InstaPay URL, Vodafone Cash wallet number, and Google Maps link.
3. The supplied ELSAADANY logo is included in `assets/elsaadany-logo.png`; a cropped emblem is used for the header and favicon in `assets/logo-icon.jpg`. Replace these files if you provide a revised logo.
4. Open `index.html` in a browser to preview.

## Publish free with GitHub Pages
1. Create a GitHub repository named `elsaadany-qr`.
2. Upload `index.html`, `styles.css`, `app.js`, `config.js`, and `README.md` to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to provide the live URL.
6. Test every button on a phone before printing the QR code.

## Publish free with Netlify
Drag the project folder into Netlify Drop, or connect the GitHub repository. Use the final published URL to create the QR code.

## Important
- Do not generate the final QR until the live URL is confirmed.
- Vodafone Cash is shown as an informational wallet number only; the customer must verify recipient details before transferring.
- `config.js` is public in a static site. Only place contact details and a wallet number that the shop intentionally wants to publish.
- The logo file is not included because the original shop logo has not been provided yet.

## Added in this update
- Larger ELSAADANY and MOBILE STORE brand text in the header and footer.
- Added TikTok and InstaPay contact cards. Set `tiktok` and `instapay` in `config.js` to activate them.


## Updated cinematic 3D intro
- The main intro is a real Three.js WebGL scene with separate 3D phone assemblies (front glass, titanium frame, rear cover/cameras, battery, motherboard and components).
- The exploded view now holds long enough to clearly see each layer separated in depth.
- A fully visible CSS 3D fallback phone is included if the browser cannot load WebGL/Three.js, instead of showing only the store name.
- The intro plays on each page load so it can be reviewed repeatedly; press **SKIP INTRO** to enter the store.
- For the full WebGL version, run through a local web server and allow the browser to load Three.js from jsDelivr (internet required).


## Premium conversion enhancements

- Added a responsive product-discovery section for smartphones, accessories, and smart gadgets.
- Each category opens a WhatsApp inquiry with a prefilled Arabic message using the configured store number.
- Added a persistent WhatsApp quick-contact action.
- Product cards intentionally ask customers to confirm current availability and prices; no inventory or prices are fabricated.

## Premium 3D intro engineering update
- Reworked the Three.js intro camera framing for compact mobile, tablet, laptop and wide desktop layouts.
- Added adaptive rendering quality for touch devices, reduced particle count on mobile, and disabled unused shadow-map work.
- Added resize observation, background-tab render pausing, WebGL context-loss fallback, and complete scene cleanup.
- Refined the CSS 3D fallback, responsive scale handling, lighting atmosphere and reduced-motion support.
