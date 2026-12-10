import type { asset } from '$app/paths';

// ponytail: placeholder contact details, swap for Tessa's real ones.
export const email = 'hello@example.com';
export const instagram = 'https://www.instagram.com/';

// Limewash plaster lives in layout.css as the `plaster` utility (light and dark versions).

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
