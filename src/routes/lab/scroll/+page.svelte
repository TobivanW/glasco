<script lang="ts">
	// ponytail: scroll-story prototype with placeholder copy; keyframes are the part to tune
	import { onMount } from 'svelte';
	import { runGlass, palettes, hex } from '#lib/glass/renderer.js';
	import { Button } from '#lib/components/ui/button/index.js';

	type Key = {
		at: number; style: number; palette: string; scale: number; lead: number; clear: number;
		warp: number; light: number[]; lightCol: number[]; night: number; glow: number;
	};
	const day = [1, 0.97, 0.9], golden = [1, 0.78, 0.55], sunset = [1, 0.6, 0.42], lamp = [1, 0.82, 0.6];
	const window_ = { style: 1, palette: 'Sunset window', scale: 2.2, warp: 0.05, night: 0, glow: 1 };
	// Scroll progress 0..1 → look. Between two keys everything blends; a style change swaps piece by piece.
	const keys: Key[] = [
		{ ...window_, at: 0, lead: 8, clear: 0.35, light: [-1.0, 0.45], lightCol: day },
		{ ...window_, at: 0.1, lead: 8, clear: 0.35, light: [-0.8, 0.4], lightCol: day },
		{ ...window_, at: 0.22, lead: 8, clear: 1, light: [-0.6, 0.35], lightCol: day }, // drains to clear glass
		{ ...window_, at: 0.3, lead: 8, clear: 1, light: [-0.4, 0.3], lightCol: day },
		{ ...window_, at: 0.4, lead: 8, clear: 0.35, light: [-0.2, 0.25], lightCol: day }, // colour seeps back
		{ ...window_, at: 0.48, lead: 3, clear: 0.35, light: [0.0, 0.2], lightCol: golden }, // lead thins to a hairline
		{ ...window_, at: 0.58, lead: 8, clear: 0.35, light: [0.2, 0.15], lightCol: golden }, // soldered back
		{ ...window_, at: 0.68, style: 0, palette: 'Teal', scale: 5, warp: 0.5, lead: 7, clear: 0.6, light: [0.5, 0.05], lightCol: golden }, // becomes the teal mirror
		{ ...window_, at: 0.74, style: 0, palette: 'Teal', scale: 5, warp: 0.5, lead: 7, clear: 0.6, light: [0.6, 0], lightCol: sunset },
		{ ...window_, at: 0.84, style: 2, palette: 'Cobalt', scale: 3.5, warp: 0.3, lead: 7, clear: 0.5, light: [0.6, -0.2], lightCol: sunset }, // the blue river
		{ ...window_, at: 0.94, style: 2, palette: 'Cobalt', scale: 3.5, warp: 0.3, lead: 7, clear: 0.5, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }, // night window
		{ ...window_, at: 1, style: 2, palette: 'Cobalt', scale: 3.5, warp: 0.3, lead: 7, clear: 0.5, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }
	];

	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	const mixArr = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));

	function sample(x: number) {
		let i = 0;
		while (i < keys.length - 2 && x > keys[i + 1].at) i++;
		const a = keys[i], b = keys[i + 1];
		const r = Math.min(Math.max((x - a.at) / (b.at - a.at), 0), 1);
		const t = r * r * (3 - 2 * r);
		return {
			u_style: a.style,
			u_style2: b.style,
			u_mix: a.style === b.style ? 0 : t,
			u_pal: mixArr(palettes[a.palette].flatMap(hex), palettes[b.palette].flatMap(hex), t),
			u_scale: mix(a.scale, b.scale, t),
			u_lead: mix(a.lead, b.lead, t),
			u_clear: mix(a.clear, b.clear, t),
			u_warp: mix(a.warp, b.warp, t),
			u_light: mixArr(a.light, b.light, t),
			u_lightCol: mixArr(a.lightCol, b.lightCol, t),
			u_night: mix(a.night, b.night, t),
			u_glow: mix(a.glow, b.glow, t)
		};
	}

	let canvas: HTMLCanvasElement;
	let progress = $state(0);
	let mouse = [0, 0];

	onMount(() => {
		const stop = runGlass(canvas, () => {
			const s = sample(progress);
			// key x is a fraction of half the screen width, so the sun stays on screen on phones
			s.u_light = [(s.u_light[0] * innerWidth) / innerHeight / 2 + mouse[0] * 0.15, s.u_light[1] + mouse[1] * 0.15]; // cursor nudges the light
			return {
				...s, u_seed: 7, u_streak: 0.5, u_rough: 0.5, u_drift: 0,
				u_leadCol: [0.13, 0.12, 0.11], u_clearCol: [0.9, 0.93, 0.92]
			};
		});
		return stop ?? undefined;
	});

	const onscroll = () => (progress = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
	const onpointermove = (e: PointerEvent) => (mouse = [(e.clientX - innerWidth / 2) / innerHeight, (innerHeight / 2 - e.clientY) / innerHeight]);

	const card = 'came max-w-md rounded-2xl bg-background/85 p-8 shadow-2xl backdrop-blur-sm';
</script>

<svelte:window {onscroll} {onpointermove} />

<canvas bind:this={canvas} class="fixed inset-0 -z-10 h-full w-full"></canvas>

<div class="fixed top-4 left-4 z-10 rounded-md bg-background/80 px-2 py-1 font-mono text-xs">{(progress * 100).toFixed(0)}%</div>

<main>
	<section class="grid min-h-screen place-items-center px-6">
		<div class="{card} text-center">
			<p class="text-sm tracking-widest text-muted-foreground uppercase">Stained glass by</p>
			<h1 class="my-2 text-6xl font-semibold">Tessa</h1>
			<p class="text-muted-foreground">Hand-cut glass, lead and light. Scroll ↓</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">It starts as clear glass</h2>
			<p class="text-muted-foreground">Placeholder: the first beat of Tessa's story. The pane behind drains to clear, textured glass.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center justify-end px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Cut, grind, foil, solder</h2>
			<p class="text-muted-foreground">Placeholder: the making. Colour seeps back, then the lead melts away and is soldered back in.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Meet Tessa</h2>
			<p class="text-muted-foreground">Placeholder: who she is. The window re-leads itself, piece by piece, into the teal round mirror.</p>
		</div>
	</section>

	<section class="flex min-h-[150vh] items-center justify-end px-6 md:px-20">
		<div class={card}>
			<h2 class="mb-2 text-2xl font-semibold">Pieces</h2>
			<p class="text-muted-foreground">Placeholder: highlighted work. The sun sets; the glass becomes the blue river.</p>
		</div>
	</section>

	<section class="grid min-h-screen place-items-center px-6">
		<div class="{card} text-center">
			<h2 class="mb-4 text-3xl font-semibold">Bring some light home</h2>
			<div class="flex flex-wrap justify-center gap-3">
				<Button size="lg">Shop ready-made</Button>
				<Button size="lg" variant="secondary">Commission a piece</Button>
			</div>
		</div>
	</section>
</main>
