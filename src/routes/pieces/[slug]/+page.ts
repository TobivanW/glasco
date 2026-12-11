import { error } from '@sveltejs/kit';
import type { Piece } from '#lib/site.js';
import json from '#lib/data/pieces.json';

// A page per piece: the home page with that piece open, so a link or share lands on the piece itself.
// ponytail: prerendered from pieces.json like the home page; a sold piece keeps its page (marked Sold), a removed one
// 404s on the next build. Once pieces come from the backend: rebuild on change, or `prerender = false` on a server.
const pieces = json as Piece[];
export const entries = () => pieces.map((pc) => ({ slug: pc.slug }));

export const load = ({ params }) => {
	const piece = pieces.find((pc) => pc.slug === params.slug);
	if (!piece) error(404, 'Piece not found');
	return { pieces, piece };
};
