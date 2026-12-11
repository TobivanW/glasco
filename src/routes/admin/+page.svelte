<script lang="ts">
	// Read-only overview of everything the site says about itself: settings from site.ts and each piece with its
	// page and share card. ponytail: static and public (nothing secret here); becomes the editing page once the
	// backend exists, behind a login.
	import '@fontsource-variable/host-grotesk';
	import { resolve } from '$app/paths';
	import { origin, siteName, siteDescription, email, instagram, formEndpoint, pieceStatus, type Piece } from '#lib/site.js';
	import pieces from '#lib/data/pieces.json';

	const settings: [string, string][] = [
		['Site name', siteName],
		['Description (search results, share cards, llms.txt)', siteDescription],
		['Site address', origin + resolve('/')],
		['Email', email],
		['Instagram', instagram],
		['Contact form endpoint', formEndpoint || 'not set: the form opens an email instead']
	];
	const files = [resolve('/sitemap.xml'), resolve('/robots.txt'), resolve('/llms.txt')];
	const label = 'text-[12px] font-medium tracking-[1.85px] uppercase opacity-60';
</script>

<svelte:head><title>Admin | {siteName}</title><meta name="robots" content="noindex" /></svelte:head>

<main class="mx-auto max-w-5xl px-5 py-16 font-['Host_Grotesk_Variable',sans-serif]">
	<a href={resolve('/')} class={label}>← Site</a>
	<h1 class="mt-6 text-[clamp(2rem,5vw,3rem)] font-medium tracking-[0.02em] uppercase">Admin</h1>
	<p class="mt-2 opacity-70">What the site uses for its name, search results and share links. Edit in <code>src/lib/site.ts</code> and <code>src/lib/data/pieces.json</code> for now.</p>

	<section class="mt-12 plaster p-8 shadow-2xl">
		<h2 class={label}>Settings</h2>
		<dl class="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-[16rem_1fr]">
			{#each settings as [k, v] (k)}
				<dt class="opacity-60">{k}</dt>
				<dd class="break-words">{v}</dd>
			{/each}
			<dt class="opacity-60">For crawlers</dt>
			<dd class="flex flex-wrap gap-4">
				{#each files as f (f)}<a href={f} class="underline">{f.split('/').pop()}</a>{/each}
			</dd>
		</dl>
	</section>

	<section class="mt-12">
		<h2 class={label}>Pieces ({pieces.length}) and their share cards</h2>
		<ul class="mt-6 grid gap-8">
			{#each pieces as Piece[] as pc (pc.slug)}
				<li class="grid gap-6 plaster p-6 shadow-2xl md:grid-cols-[1fr_20rem]">
					<div>
						<a href={resolve('/pieces/[slug]', { slug: pc.slug })} class="text-[20px] font-medium underline">{pc.name}</a>
						<p class="mt-1 opacity-70">{pc.kind} · {pc.size} · {pieceStatus(pc)}</p>
						<p class="mt-3">{pc.about}</p>
						<p class="mt-3 text-[13px] opacity-60">/pieces/{pc.slug} · photo {pc.src}</p>
					</div>
					<a href={resolve('/og/[slug].png', { slug: pc.slug })}>
						<img src={resolve('/og/[slug].png', { slug: pc.slug })} alt="Share card for {pc.name}" loading="lazy" class="w-full shadow" />
					</a>
				</li>
			{/each}
		</ul>
	</section>
</main>
