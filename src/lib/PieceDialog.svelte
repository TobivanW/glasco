<script lang="ts">
	// Detail overlay for one piece: photo filling one half, plaster info panel on the other. Three states:
	// for sale (reserve it), sold, or portfolio (shows what's possible: start a commission).
	// The open piece is mirrored in the URL hash (#teal-round) so a piece can be linked to straight away.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import type { Piece } from '#lib/site.js';
	import ContactForm from '#lib/ContactForm.svelte';

	let { pieces, index = $bindable(), onlink }: { pieces: Piece[]; index: number | null; onlink?: () => void } = $props();

	let dialog = $state<HTMLDialogElement>();
	// Keep showing the last piece while the overlay fades out.
	let last = $state<Piece | null>(null);
	$effect(() => {
		if (index !== null) last = pieces[index];
	});
	const pc = $derived(last);
	const status = $derived(!pc ? null : pc.price && !pc.sold ? 'sale' : pc.sold ? 'sold' : 'portfolio');

	let shown: string | null = null;
	$effect(() => {
		const slug = index === null ? null : pieces[index].slug;
		if (!dialog || slug === shown) return; // only act on a change, so an incoming #hash isn't wiped before it's read
		shown = slug;
		if (slug && !dialog.open) dialog.showModal();
		if (!slug && dialog.open) dialog.close();
		// replaceState: browsing pieces doesn't stack up history entries
		history.replaceState(history.state, '', location.pathname + location.search + (slug ? `#${slug}` : ''));
	});

	// #slug in the URL (on load or when a link changes it) opens that piece.
	function fromHash() {
		const i = pieces.findIndex((p) => p.slug === location.hash.slice(1));
		if (i >= 0) {
			index = i;
			onlink?.();
		}
	}
	onMount(fromHash);

	const step = (d: number) => index !== null && (index = (index + d + pieces.length) % pieces.length);


	const label = 'text-[12px] font-medium tracking-[1.85px] uppercase';
	const near = (d: number) => pieces[((index ?? pieces.indexOf(pc!)) + d + pieces.length) % pieces.length];
</script>

<svelte:window
	onhashchange={fromHash}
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
					<button onclick={() => (index = null)} class="{label} absolute top-6 right-6 z-10 text-white mix-blend-difference transition-opacity hover:opacity-60 md:top-5">
						Close
					</button>

					<div class="rise" style:--i={1}>
						<p class={label}>{status === 'portfolio' ? 'Portfolio' : status === 'sold' ? 'Sold' : 'For sale'}</p>
						<div class="mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
						<h2 class="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">{pc.name}</h2>
						<p class="mt-4 text-[15px] opacity-70">{pc.kind} · {pc.size}</p>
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
