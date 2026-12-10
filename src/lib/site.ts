import type { asset } from '$app/paths';

// ponytail: placeholder contact details, swap for Tessa's real ones.
export const email = 'hello@example.com';
export const instagram = 'https://www.instagram.com/';

// Limewash plaster: soft darker clouds from SVG noise, rendered once as a tile and multiplied over the plaster colour.
export const limewash = `url("data:image/svg+xml,${encodeURIComponent(
	"<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.0025' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.36 0 0 0 0 0.3 0.7 0 0 0 -0.35'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>"
)}")`;

// Pieces come from src/lib/data/pieces.json through src/routes/+page.ts.
// ponytail: static JSON for now; later the load function fetches them from the backend.
export type Piece = {
	slug: string;
	src: Parameters<typeof asset>[0];
	name: string;
	kind: string; // what it is and when, e.g. "Mirror, 2025"
	size: string;
	about: string;
	price?: number; // set = for sale, otherwise a portfolio piece that shows what's possible
	sold?: boolean; // for-sale piece that has been sold: stays in the grid as an example
};
