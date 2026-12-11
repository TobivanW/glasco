import type { asset } from '$app/paths';

// Where the site lives, without the base path (resolve() adds that). Used for canonical URLs, sitemap and share cards.
// ponytail: GitHub Pages demo; set to the real domain when it moves.
export const origin = 'https://tobivanw.github.io';
// Absolute URL for a resolve()/asset() path. Prerendered pages get relative paths ("./x"), so resolve against the page URL.
export const abs = (path: string, url: { href: string }) => origin + new URL(path, url.href).pathname;
export const siteName = 'Tessa Stained Glass';
export const siteDescription =
	'Handmade stained-glass mirrors, window panels and commissions by Tessa. Finished pieces for sale, and new ones made to order for your light.';

export const email = 'notjustonething@hotmail.com';
export const instagram = 'https://www.instagram.com/tessadoetdingen/';

// Where contact forms are sent: Forminit for now (https://forminit.com, public mode), our own backend later.
// The form posts multipart FormData with Forminit's field names (fi-sender-email, fi-text-message, fi-file-images[]…);
// a future backend route can accept the same names. Paste the form ID from app.forminit.com below.
// Empty = not set up: the form opens a pre-filled email instead (the visitor attaches images in their mail app).
const forminitFormId = 'rgfl7ymjswr';
export const formEndpoint = forminitFormId ? `https://forminit.com/f/${forminitFormId}` : '';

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

// One line on where a piece stands, for search, share cards and llms.txt.
export const pieceStatus = (pc: Piece) => (pc.sold ? 'Sold' : pc.price ? `For sale, €${pc.price}` : 'Portfolio piece, can be commissioned');
