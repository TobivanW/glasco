import { resolve } from '$app/paths';
import { abs } from '#lib/site.js';

export const prerender = true;

// Everyone welcome, search engines and AI crawlers (GPTBot, ClaudeBot, Google-Extended…) alike.
export const GET = ({ url }) =>
	new Response(`User-agent: *\nAllow: /\n\nSitemap: ${abs(resolve('/sitemap.xml'), url)}\n`, { headers: { 'content-type': 'text/plain' } });
