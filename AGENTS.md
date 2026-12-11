# Agent notes

Tessa Stained Glass: portfolio + shop for a solo stained-glass artist. See README.md for what's on the site.
Read this before changing anything visual.

## Design decisions

- **The glass is the hero.** A WebGL stained-glass window (`src/lib/glass/`) sits fixed behind everything. Content
  floats over it on plaster panels; never cover it with flat full-width backgrounds. The page background lives on
  `html` and `body` stays transparent, or the body paints over the canvas.
- **Plaster, not cards.** Panels use the `plaster` utility (limewash texture, `layout.css`). Day: visible limewash.
  Night: almost no visible pattern, near-plain dark.
- **Night = candlelight.** Dark mode dims the window and lights it with a warm, even, yellow glow plus a soft spot,
  not white light. Light follows the mouse on desktop only (not touch).
- **Type and buttons.** Host Grotesk, uppercase labels with wide tracking (`tracking-[1.85px]`), a short 12px rule
  under section labels. Buttons are outline pills (`rounded-full`, inset 2px `currentColor` ring) that fill on hover.
- **Scroll story (home).** The window starts as an arch beside the title (below it on phones), zooms in (pieces
  grow) until it covers the screen, then the grid rises over it. Zoom stops once the window has left the view, so the
  grid arrives without much zooming. Tuning knobs are the constants at the top of `src/routes/+page.svelte`. Hero text moves out of the window's way instead of overlapping it.
- **Overlays.** Native `<dialog>` with `closedby="any"`: centred modal on big screens, full-screen sheet on phones.
  Open animation via the `overlay` class and staggered `.rise` children (`--i`). No layout shift: scrollbar gutter
  is reserved and the root turns dark while a dialog is open. Modals size to their content (`h-fit`), padding
  equal on all sides.
- **Header.** Thin "T." logo (back to top) and menu; they get small plaster tiles behind them once the window
  scrolls under the header, so they stay readable.
- **Half portfolio, half shop.** Pieces without a price are portfolio ("Let's make one like it"), priced ones are for
  sale, `sold` ones say Sold. Copy should keep both sides in mind: show what's possible, invite commissions.
- **Tessa's taste (first feedback, Dec 2026).** Lead reads black, never silver. Scroll may change the glass's
  colours but not morph it into other designs. Big calm pieces behind content, not a small busy pattern. She prefers
  the organic shapes of her mirrors to straight window lines. Colours and name/logo are still open (working idea:
  "TessGlass"); keep them easy to swap. Only for-sale pieces can be reserved.
- **Respect reduced motion**; native scrollbars, styled thin to blend in.

## Code conventions

- SvelteKit + Svelte 5 runes, Tailwind v4, pnpm. Imports use `#lib/...` (package imports), not `$lib`.
- Shared state in `.svelte.ts` modules (`theme.svelte.ts`, `contact.svelte.ts`); open the contact modal with
  `openContact()`.
- Links and assets through `resolve()` / `asset()` from `$app/paths` (the site runs under `/glasco` on Pages).
  Prerendered: every `#anchor` must exist on the page or the build fails.
- SEO: every public page renders `<Meta>` (title, description, canonical, share card) and is listed in
  `src/routes/sitemap.xml`; `llms.txt` and `robots.txt` are generated routes. Dev pages get `noindex`. Absolute URLs
  via `abs()` from `site.ts` (prerendered paths are relative).
- Pieces have their own URL, `/pieces/[slug]`: the home page with that piece's overlay open (the overlay keeps the URL
  in step). Share cards are generated at build time by `src/routes/og/[slug].png` (satori + sharp). `/admin` lists
  the site's settings and pieces with their cards (read-only for now).
- Pieces come from `src/lib/data/pieces.json`; a backend replaces it later (so pieces can be marked sold).
- Contact form posts to Forminit with its field names (`fi-sender-email`, `fi-text-message`, `fi-file-images[]`…,
  others are dropped) and needs `Accept: application/json`. Images are compressed in the browser (`compress.ts`).
- Prefer the simplest thing that works: native platform features over libraries, no speculative abstractions.

## Checks

`pnpm check` must pass with 0 errors and 0 warnings. Before deploying, also run
`GITHUB_PAGES=true BASE_PATH=/glasco pnpm build`. Check visual changes in a browser on desktop and phone widths,
in both day and night mode.

Original photos in `tmp/` are gitignored; web versions live in `static/placeholder/`. Don't commit secrets
(`.env`).
