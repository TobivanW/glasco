<script lang="ts">
	// Detail overlay for one piece: photo filling one half, plaster info panel on the other. Three states:
	// for sale (reserve it), sold, or portfolio (shows what's possible: start a commission).
	// The open piece is mirrored in the URL (/pieces/teal-round) so a piece can be linked to straight away.
	import { onMount } from 'svelte';
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { abs, siteName, type Piece } from '#lib/site.js';
	import ContactForm from '#lib/ContactForm.svelte';
	import { siPinterest, siFacebook, siWhatsapp } from 'simple-icons';
	import Link from '@lucide/svelte/icons/link';
	import Share from '@lucide/svelte/icons/share';

	let { pieces, index = $bindable() }: { pieces: Piece[]; index: number | null } = $props();

	let dialog = $state<HTMLDialogElement>();
	// Keep showing the last piece while the overlay fades out.
	let last = $state<Piece | null>(null);
	$effect(() => {
		if (index !== null) last = pieces[index];
	});
	// straight from index too, so a piece page's server HTML already holds the piece's details
	const pc = $derived(index !== null ? pieces[index] : last);
	const status = $derived(!pc ? null : pc.price && !pc.sold ? 'sale' : pc.sold ? 'sold' : 'portfolio');

	let shown: string | null = null;
	$effect(() => {
		const slug = index === null ? null : pieces[index].slug;
		if (!dialog || slug === shown) return; // only act on a change
		shown = slug;
		if (slug && !dialog.open) dialog.showModal();
		if (!slug && dialog.open) dialog.close();
		// replaceState: browsing pieces doesn't stack up history entries
		const to = slug ? resolve('/pieces/[slug]', { slug }) : resolve('/');
		if (location.pathname !== to) replaceState(to, {});
	});


	// Sharing: the device's share sheet (phones; covers Instagram, which has no web share link), share links for the
	// networks that matter for craft (no third-party scripts), and copy link. Always the live site's address, so a
	// link shared from anywhere shows the piece's share card.
	const link = $derived(pc ? abs(resolve('/pieces/[slug]', { slug: pc.slug }), page.url) : '');
	const shareTo = $derived.by(() => {
		if (!pc) return [];
		const [u, t, photo] = [link, `${pc.name} by ${siteName}`, abs(asset(pc.src), page.url)].map(encodeURIComponent);
		return [
			{ icon: siPinterest, href: `https://pinterest.com/pin/create/button/?url=${u}&media=${photo}&description=${t}` },
			{ icon: siFacebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
			{ icon: siWhatsapp, href: `https://wa.me/?text=${t}%20${u}` }
		];
	});
	let canShare = $state(false);
	onMount(() => (canShare = !!navigator.share));
	let copied = $state(false);
	async function copy() {
		await navigator.clipboard.writeText(link);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}

	const step = (d: number) => index !== null && (index = (index + d + pieces.length) % pieces.length);


	const label = 'text-[12px] font-medium tracking-[1.85px] uppercase';
	const near = (d: number) => pieces[((index ?? pieces.indexOf(pc!)) + d + pieces.length) % pieces.length];
</script>

<svelte:window
	onkeydown={(e) => index !== null && (e.key === 'ArrowRight' ? step(1) : e.key === 'ArrowLeft' && step(-1))}
/>

<dialog
	bind:this={dialog}
	closedby="any"
	onclick={(e) => e.target === e.currentTarget && e.currentTarget.close()} // closedby fallback for Safari: tap outside closes
	onclose={() => (index = null)}
	class="overlay m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto plaster font-['Host_Grotesk_Variable',sans-serif] text-foreground backdrop:bg-[#121211]/70 backdrop:backdrop-blur-sm md:m-auto md:h-[min(88vh,860px)] md:w-fit md:max-w-[94vw] md:overflow-hidden md:shadow-2xl"
>
	{#if pc}
		<!-- keyed so prev/next re-runs the entrance -->
		{#key pc.slug}
			<!-- phones: full-screen sheet that scrolls as a whole. md+: centred modal, the photo at full height in its own
			     shape (so no crop and no border) and the info column scrolling on its own -->
			<div class="flex flex-col md:h-full md:flex-row">
				<img
					src={asset(pc.src)}
					alt={pc.name}
					class="rise max-h-[75vh] w-full object-cover [--from:-24px_0] md:h-full md:max-h-none md:w-auto md:max-w-[calc(94vw-440px)] md:shrink-0"
				/>

				<div class="flex flex-col p-8 md:w-[440px] md:shrink-0 md:overflow-y-auto md:p-12">
					<!-- phones: over the photo, so on a small plaster tile like the header's; md+: over the plain info column -->
					<button onclick={() => (index = null)} class="{label} absolute top-4 right-4 z-10 transition-opacity hover:opacity-60 max-md:plaster max-md:px-4 max-md:py-3 max-md:shadow-lg md:top-5 md:right-6">
						Close
					</button>

					<div class="rise" style:--i={1}>
						<p class={label}>{status === 'portfolio' ? 'Portfolio' : status === 'sold' ? 'Sold' : 'For sale'}</p>
						<div class="mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
						<h2 class="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">{pc.name}</h2>
						<p class="mt-4 text-[15px] opacity-70">{pc.kind} · {pc.size}</p>
						<div class="{label} mt-5 flex flex-wrap gap-x-5 gap-y-2 [&>*]:flex [&>*]:items-center [&>*]:gap-1.5 [&>*]:uppercase [&>*]:transition-opacity [&>*:hover]:opacity-60">
							{#if canShare}
								<button onclick={() => navigator.share({ title: pc.name, url: link }).catch(() => {})}><Share class="size-3.5 opacity-70" />Share</button>
							{/if}
							{#each shareTo as { icon, href } (icon.slug)}
								<a {href} target="_blank" rel="noopener noreferrer">
									<svg viewBox="0 0 24 24" class="size-3.5 fill-current opacity-70" aria-hidden="true"><path d={icon.path} /></svg>{icon.title}
								</a>
							{/each}
							<button onclick={copy}><Link class="size-3.5 opacity-70" />{copied ? 'Link copied' : 'Copy link'}</button>
						</div>
						<p class="mt-6 max-w-[480px] text-[17px] leading-relaxed">{pc.about}</p>
					</div>

					<div class="rise mt-10 max-w-[480px] border-t border-current/15 pt-8" style:--i={2}>
						{#if status === 'sale'}
							<p class="text-[28px] font-medium">€{pc.price}</p>
							<p class="mt-2 text-[15px] leading-relaxed opacity-70">
								Finished and ready to take home. Leave your details and I'll get back to you about pickup or delivery.
							</p>
						{:else if status === 'sold'}
							<p class="text-[15px] leading-relaxed">
								This one has found its home. Like it? I can make something in the same spirit, in your own shape and colours.
							</p>
						{:else}
							<p class="text-[15px] leading-relaxed">
								This piece is here to show what's possible. Like the idea? Tell me about your space and we'll work out one of
								your own: shape, colours, size and price agreed together.
							</p>
						{/if}

						<div class="mt-8">
							<ContactForm piece={pc} intent={status === 'sale' ? 'reserve' : 'commission'} />
						</div>
					</div>

					<nav class="rise mt-auto flex justify-between pt-16 {label}" style:--i={3}>
						<button onclick={() => step(-1)} class="text-left transition-opacity hover:opacity-60">
							<span class="block opacity-50">← Previous</span>{near(-1).name}
						</button>
						<button onclick={() => step(1)} class="text-right transition-opacity hover:opacity-60">
							<span class="block opacity-50">Next →</span>{near(1).name}
						</button>
					</nav>
				</div>
			</div>
		{/key}
	{/if}

</dialog>
