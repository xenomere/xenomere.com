# xenomere.com

Static EU/US conversion and legal site for **Xenomere Coaching — Complex Body Recomposition** (`Xenomere OÜ`, GitHub Pages with custom domain `CNAME = xenomere.com`).

## Structure
- `index.html` — Hybrid A+D machined titanium studio landing page, 3-phone floating Miro v2 stack, 3-widget bento row, interactive Male/Female/Lower Home anatomy switcher + Sprint A screen gallery, 2-tier EU/US offer (`$199 / €189` Guided · `$399 / €379` Private, 12-week min), example coaching profiles, and browser-local 6-question scope & compliance gate (zero Art. 9 data transmitted).
- `style.css` — Dark machined titanium studio theme (`body.page-studio`) + luminous silver-platinum legal reading theme (`body.page-reading`) with self-hosted OFL WOFF2 fonts (`Plus Jakarta Sans` + `IBM Plex Mono`, zero third-party requests, zero cookies).
- `assets/screens/` — Compressed `600×1305` WebP captures of real Miro v2 & Sprint A iOS screens (`miro-home-upper`, `miro-female-upper`, `miro-home-lower`, `miro-female-lower-back`, `miro-program`, `miro-workout`, `miro-progress`, `miro-nutrition`, `miro-symptoms`, `miro-labs`).
- `assets/config.js` — EU Stripe Checkout Links (`GUIDED`/`PRIVATE` × `USD`/`EUR`), Cal.com EU (`cal.eu`) fit-call link, and live statutory withdrawal endpoint (`withdrawal.live: true`).
- `assets/site.js` — Native `<dialog>` mobile drawer, USD/EUR switcher, interactive bento preview toggles, Male/Female/Lower/Glutes anatomy switcher, browser-local compliance gate, and `/withdraw/` confirmation handler.
- Legal, support, and statutory EU withdrawal routes: `/privacy/`, `/terms/`, `/health-disclaimer/`, `/delete-account/`, `/support/`, `/cookies/`, `/legal/`, and `/withdraw/`.

## Local Preview
```bash
python3 -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765`.
