import { readFile } from 'node:fs/promises';
import { error } from '@sveltejs/kit';
import satori from 'satori';
import sharp from 'sharp';
import { siteName, pieceStatus, type Piece } from '#lib/site.js';
import pieces from '#lib/data/pieces.json';

export const prerender = true;
export const entries = () => (pieces as Piece[]).map((pc) => ({ slug: pc.slug }));

// Share card (1200×630) for a piece: photo on the left, a limewash plaster panel with the name on the right.
// ponytail: placeholder branding in the site's own style; restyle here once the brand is settled.
// Files are read relative to the project root, which is where the build runs.
const W = 1200, H = 630, PHOTO = 560;
const ink = '#2a2622', paper = '#f8f5f0';
const font = readFile('node_modules/@fontsource/host-grotesk/files/host-grotesk-latin-500-normal.woff');

// satori takes a React-like tree; this keeps it readable without JSX
const h = (type: string, style: Record<string, unknown>, ...children: unknown[]) => ({ type, props: { style, children } });

export const GET = async ({ params }) => {
	const pc = (pieces as Piece[]).find((p) => p.slug === params.slug);
	if (!pc) error(404);

	const label = { fontSize: 20, letterSpacing: 4, textTransform: 'uppercase' };
	const text = await satori(
		h('div', { position: 'absolute', left: PHOTO, top: 0, width: W - PHOTO - 128, height: H - 128, padding: 64, // satori: width and height exclude padding
			 display: 'flex', flexDirection: 'column', color: ink, fontFamily: 'Host Grotesk' },
			h('div', label, siteName),
			h('div', { width: 16, height: 2, background: ink, marginTop: 20 }),
			h('div', { flexGrow: 1 }),
			h('div', { fontSize: 56, lineHeight: 1.05, textTransform: 'uppercase' }, pc.name),
			h('div', { fontSize: 24, marginTop: 20, opacity: 0.65 }, `${pc.kind} · ${pc.size}`),
			h('div', { ...label, fontSize: 22, marginTop: 36 }, pieceStatus(pc))
		) as never,
		{ width: W, height: H, fonts: [{ name: 'Host Grotesk', data: await font, weight: 500 }] }
	);

	// plaster: the same limewash noise as the `plaster` utility in layout.css, over the light plaster colour
	const plaster = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency="0.0025" numOctaves="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0.42 0 0 0 0 0.36 0 0 0 0 0.3 0.95 0 0 0 -0.475"/></filter><rect width="100%" height="100%" fill="${paper}"/><rect width="100%" height="100%" filter="url(#f)"/></svg>`;
	const photo = await sharp(`static/${pc.src}`).resize(PHOTO, H, { fit: 'cover' }).toBuffer();

	const png = await sharp(Buffer.from(plaster))
		.composite([{ input: photo, left: 0, top: 0 }, { input: Buffer.from(text) }])
		.png()
		.toBuffer();
	return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
