import { resolve } from '$app/paths';
import { abs, type Piece } from '#lib/site.js';
import pieces from '#lib/data/pieces.json';

export const prerender = true;

// Public pages only: add a route here when one is added (lab, styleguide and admin stay out, they're noindex).
const pages = [resolve('/'), resolve('/about'), ...(pieces as Piece[]).map((pc) => resolve('/pieces/[slug]', { slug: pc.slug })), resolve('/llms.txt')];

export const GET = ({ url }) =>
	new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
			.map((p) => `\t<url><loc>${abs(p, url)}</loc></url>`)
			.join('\n')}\n</urlset>\n`,
		{ headers: { 'content-type': 'application/xml' } }
	);
