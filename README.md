# Website for Cake Shops

An animated, single-page website for custom-cake bakeries and dessert shops. It is a static site: fast, cheap to host, and easy to rebrand for a new bakery by editing two data files.

**Live demo:** https://rise-and-bake-demo.netlify.app

![Hero: a 3D cake that leans toward the cursor](docs/screenshots/hero.jpg)

## What's inside

| Section | What it does |
|---|---|
| **Preloader** | The bakery's name fills from the bottom like batter rising in a tin. Skipped on repeat visits. |
| **Hero** | A 3D cake built in code (Three.js) on a gold stand. It drops in tier by tier, leans toward the cursor and wobbles when clicked, over a soft looping background video. |
| **Cake anatomy** | A pinned scroll scene where the cake separates into sponge, filling, frosting and finish, with the matching ordering options. |
| **Flavour book** | A horizontal scrolling gallery of flavour families, with photos in arched "shop window" frames that tilt toward the cursor. |
| **Recent creations** | Cake photos dealt out like cards as you scroll, with a warm spotlight that follows the cursor. Click a photo for a larger view with an "Order something like this" button. |
| **Party treats** | A box of illustrated treats with real physics (Matter.js). Pick them up and throw them. |
| **Order form** | An 8-step custom-cake form with a macaron mascot whose eyes follow the cursor. It produces a ready-to-send message (copy, DM or email), so no backend is needed. |
| **Footer** | Chocolate footer with a frosting drip, contact details and a slow marquee. |

Site-wide touches:
- a custom cursor;
- sprinkles that burst wherever you click;
- smooth scrolling;
- frosting-drip section edges that lengthen as you scroll.

| | | |
|---|---|---|
| ![Cake anatomy](docs/screenshots/anatomy.jpg) | ![Flavour book](docs/screenshots/flavours.jpg) | ![Recent creations](docs/screenshots/gallery.jpg) |
| ![Party treats](docs/screenshots/party-treats.jpg) | ![Order form](docs/screenshots/order.jpg) | ![Mobile](docs/screenshots/mobile.jpg) |

## Performance and accessibility
- **Lighthouse (mobile):** Performance 93, Accessibility 97, Best Practices 100, SEO 100.
- **3D only on capable desktops:** the live 3D cake only runs on desktops with a real GPU. Phones, tablets and low-power devices get pre-rendered stills with the same drop-in, tilt and tap animations, and never download Three.js.
- **Reduced motion:** honoured everywhere (no smooth scroll, static scenes, video paused).
- **Responsive:** layouts for phone, tablet and desktop.
- **Keyboard and screen readers:** keyboard-friendly form with clear errors and screen-reader announcements.

## Tech
[Astro](https://astro.build) (static output) · [GSAP](https://gsap.com) + ScrollTrigger · [Lenis](https://lenis.darkroom.engineering) · [Three.js](https://threejs.org) · [Matter.js](https://brm.io/matter-js/) · self-hosted Bodoni Moda, Jost and Allura fonts. No UI framework.

## Run it
```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve the built site
```
Node 22+.

## Rebrand for a new bakery
1. **`src/data/site.ts`:** name, wordmark words, contact details, and which media slots are ready.
2. **`src/data/menu.ts`:** flavour families, party treats and order-form options.
3. **`src/data/gallery.ts`:** recent-creation photos and captions.
4. **`public/media/`:** photos and the background video. Prompts for generating matching AI assets are in [`docs/ASSET_PROMPTS.md`](docs/ASSET_PROMPTS.md).
5. **`src/styles/tokens.css`:** colours, fonts and spacing.

## Deploy
Built for any static host. Netlify config is included (`netlify.toml`); step-by-step instructions are in [`docs/DEPLOY.md`](docs/DEPLOY.md).

## Licence
© 2026 Basu Singh. All rights reserved. See [`LICENSE`](LICENSE). The code is shared for viewing only; contact basudps@gmail.com for use.
