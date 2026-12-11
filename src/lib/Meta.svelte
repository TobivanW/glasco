<script lang="ts">
	// Title, description, canonical URL and share card for one page; `ld` adds schema.org JSON-LD.
	import { page } from '$app/state';
	import { asset } from '$app/paths';
	import { abs, origin, siteName } from '#lib/site.js';

	let { title, description, image = asset('placeholder/teal-round.webp'), ld }: {
		title: string;
		description: string;
		image?: string; // a resolve() or asset() path
		ld?: object;
	} = $props();

	const url = $derived(origin + page.url.pathname);
	// `<` escaped so text in the data can't close the script tag
	const json = $derived(ld && JSON.stringify(ld).replaceAll('<', '\\u003c'));
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content={siteName} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={abs(image, page.url)} />
	<meta name="twitter:card" content="summary_large_image" />
	{#if json}
		{@html `<script type="application/ld+json">${json}</script>`}
	{/if}
</svelte:head>
