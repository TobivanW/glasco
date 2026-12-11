import { asset, resolve } from '$app/paths';
import { abs, siteName, siteDescription, email, instagram, type Piece, pieceStatus } from '#lib/site.js';
import pieces from '#lib/data/pieces.json';

export const prerender = true;

// llms.txt (https://llmstxt.org): the site in plain Markdown for AI agents and crawlers.

export const GET = ({ url }) => {
	const home = abs(resolve('/'), url);
	const text = `# ${siteName}

> ${siteDescription}

Tessa is a solo stained-glass artist. She makes mirrors, window panels and doors from cut, copper-foiled and soldered
glass. Some pieces are for sale; the others show what she can make, and any of them can be the start of a commission:
shape, colours, size and price agreed together.

## Pages

- [Home and pieces](${home}): the stained-glass work, with prices for pieces that are for sale
- [About Tessa](${abs(resolve('/about'), url)}): how she works and how commissions go

## Pieces

${(pieces as Piece[])
	.map((pc) => `- [${pc.name}](${abs(resolve('/pieces/[slug]', { slug: pc.slug }), url)}) (${pc.kind}, ${pc.size}). ${pieceStatus(pc)}. ${pc.about} Photo: ${abs(asset(pc.src), url)}`)
	.join('\n')}

## Contact

- Contact form on every page (questions, reservations, commission ideas, with photos)
- Email: ${email}
- Instagram: ${instagram}
`;

	return new Response(text, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
};
