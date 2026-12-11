# Tessa Stained Glass

Website for Tessa, a solo stained-glass artist: part portfolio, part shop. Half the pieces show what she can make,
half are for sale; every piece can lead to a commission.

Live demo: https://tobivanw.github.io/glasco/

## What's on it

- **Home (`/`)**: a hand-drawn stained-glass window (WebGL shader) fills the screen and zooms as you scroll, then the
  grid of pieces slides in over it. Click a piece for its story, price or "one like it" request. Pieces link
  directly with `/pieces/<slug>`.
- **About (`/about`)**: Tessa's story, chapter by chapter.
- **Contact**: one form everywhere (hero, menu, above the grid, about page, piece overlay) for questions,
  reservations and commission ideas, with inspiration links and photos.
- **Day / night**: follows the browser, with an Auto/Day/Night override in the menu. At night the window is lit by
  candlelight.
- **`/lab`**: playground for designing the glass look (styles, palettes, light).

## Develop

```sh
pnpm install
pnpm dev        # http://localhost:5173
pnpm check      # types + Svelte checks
```

Pieces live in `src/lib/data/pieces.json` (`price` = for sale, `sold: true` = sold, no price = portfolio).
Photos go in `static/placeholder/` as WebP. Contact details and the form service are in `src/lib/site.ts`.

## Contact form

Static site, so no server of our own (yet). The form posts to [Forminit](https://forminit.com) (free plan:
25 MB per message, 100 MB storage). Photos are shrunk to WebP in the browser first. Clear `forminitFormId` in
`src/lib/site.ts` and the form falls back to opening a pre-filled email. Later it moves to our own backend, which can
accept the same field names.

In Forminit's settings the form must be **Public** with `localhost` and `tobivanw.github.io` under Authorized
Domains (otherwise submissions land in Spam).

## Deploy

Pushing to `main` builds and publishes to GitHub Pages (`.github/workflows/pages.yml`; repo Settings → Pages →
Source: GitHub Actions). Local check of the Pages build:

```sh
GITHUB_PAGES=true BASE_PATH=/glasco pnpm build
```

Stack: SvelteKit, Svelte 5, Tailwind v4, shadcn-svelte, pnpm.
