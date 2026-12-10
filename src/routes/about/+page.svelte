<script lang="ts">
	import { resolve } from '$app/paths';
	// ponytail: about-page prototype with placeholder copy; the keys are the part to tune
	import GlassBackdrop, { type GlassKey } from '#lib/glass/GlassBackdrop.svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	const day = [1, 0.97, 0.9], golden = [1, 0.78, 0.55], sunset = [1, 0.6, 0.42], lamp = [1, 0.82, 0.6];
	const window_ = { style: 1, palette: 'Sunset window', scale: 2.2, warp: 0.05, night: 0, glow: 1 };
	const teal = { ...window_, style: 0, palette: 'Teal', scale: 5, warp: 0.5, lead: 7, clear: 0.6 };
	const river = { ...window_, style: 2, palette: 'Cobalt', scale: 3.5, warp: 0.3, lead: 7, clear: 0.5 };
	// 6 sections → section i starts at i / 5.
	const keys: GlassKey[] = [
		{ ...window_, at: 0, lead: 8, clear: 0.35, light: [-1.0, 0.45], lightCol: day },
		{ ...window_, at: 0.1, lead: 8, clear: 0.35, light: [-0.8, 0.4], lightCol: day },
		{ ...window_, at: 0.22, lead: 8, clear: 1, light: [-0.6, 0.35], lightCol: day }, // drains to clear glass
		{ ...window_, at: 0.3, lead: 8, clear: 1, light: [-0.4, 0.3], lightCol: day },
		{ ...window_, at: 0.4, lead: 8, clear: 0.35, light: [-0.2, 0.25], lightCol: day }, // colour seeps back
		{ ...window_, at: 0.48, lead: 3, clear: 0.35, light: [0.0, 0.2], lightCol: golden }, // lead thins to a hairline
		{ ...window_, at: 0.58, lead: 8, clear: 0.35, light: [0.2, 0.15], lightCol: golden }, // soldered back
		{ ...teal, at: 0.68, light: [0.5, 0.05], lightCol: golden }, // becomes the teal mirror
		{ ...teal, at: 0.74, light: [0.6, 0], lightCol: sunset },
		{ ...river, at: 0.84, light: [0.6, -0.2], lightCol: sunset }, // the blue river
		{ ...river, at: 0.94, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }, // night window
		{ ...river, at: 1, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }
	];

	let main = $state<HTMLElement>();
	const card = 'came max-w-md rounded-2xl bg-background/85 p-8 shadow-2xl backdrop-blur-sm';
</script>

<GlassBackdrop {keys} container={main} />

<main bind:this={main}>
	<section class="grid min-h-screen place-items-center px-6">
		<div class="{card} text-center">
			<p class="text-sm tracking-widest text-muted-foreground uppercase">About</p>
			<h1 class="my-2 text-5xl font-semibold">Meet Tessa</h1>
			<p class="text-muted-foreground">Placeholder: one line about who she is. Scroll ↓</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">It starts as clear glass</h2>
			<p class="text-muted-foreground">Placeholder: how she got into glass. The pane behind drains to clear, textured glass.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center justify-end px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Cut, grind, foil, solder</h2>
			<p class="text-muted-foreground">Placeholder: the making. Colour seeps back, the lead thins and is soldered back in.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Her style</h2>
			<p class="text-muted-foreground">Placeholder: shapes and colours she loves. The window re-leads itself into the teal round mirror.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center justify-end px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Made for your light</h2>
			<p class="text-muted-foreground">Placeholder: pieces made for a specific window or wall. The sun sets; the glass becomes the blue river.</p>
		</div>
	</section>

	<section class="grid min-h-screen place-items-center px-6">
		<div class="{card} text-center">
			<h2 class="mb-4 text-3xl font-semibold">Bring some light home</h2>
			<div class="flex flex-wrap justify-center gap-3">
				<Button size="lg" href={resolve('/')}>See the pieces</Button>
				<Button size="lg" variant="secondary">Commission a piece</Button>
			</div>
		</div>
	</section>
</main>
