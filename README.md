# xenomere.com

Static EU/US conversion and legal site for **Xenomere Coaching — Complex Body Recomposition** (`Xenomere OÜ`, GitHub Pages with custom domain `CNAME = xenomere.com`).

## Structure
- `index.html` — Hybrid A+D machined titanium studio landing page, 3-phone floating app stack (iOS 17+ & Android), 3-widget bento row, interactive 8-view Body Explorer (`Male`/`Female` × `Upper`/`Lower` × `Front`/`Back` with on-screen pill hotspots), Founder editorial portrait & 12-week block blueprints, 2-tier EU/US monthly offer (`$199 / €189` Guided · `$399 / €379` Private, 3-month min), 4-step Coaching Application (`01 / 04` → `04 / 04`; Q1–Q3 stay browser-local), and 10 buyer FAQs.
- `style.css` — Dark machined titanium studio theme (`body.page-studio`) + luminous silver-platinum legal reading theme (`body.page-reading`) with self-hosted OFL WOFF2 fonts (`Plus Jakarta Sans` + `IBM Plex Mono`, zero third-party requests, zero cookies).
- `assets/` — Refined B brand assets (`favicon.svg`, `apple-touch-icon.png`, `og-mark.png`, `xenomere-mark-*.svg`, `xenomere-wordmark-*.svg`), Founder editorial studio portrait (`founder-aleksandar.webp`, `960×1200`), and `assets/screens/` (`600×1305` WebP captures covering all 8 interactive body views plus coaching workflow screens).
- `assets/config.js` — Live EU Stripe Payment Links (`GUIDED`/`PRIVATE` × `USD`/`EUR`), Stripe Billing Portal handoff (`stripePortal.live: true`), Cal.com EU (`cal.eu`) fit-call config, and live statutory withdrawal endpoint (`withdrawal.live: true`).
- `assets/site.js` — Native `<dialog>` mobile drawer, USD/EUR switcher, interactive bento preview toggles, 8-view Body Explorer with preloading, 4-step coaching application, and `/withdraw/` confirmation handler.
- Legal, support, and statutory EU withdrawal routes: `/privacy/`, `/terms/`, `/health-disclaimer/`, `/delete-account/`, `/support/`, `/cookies/`, `/legal/`, and `/withdraw/`.

## Local Preview
```bash
python3 -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765`.
