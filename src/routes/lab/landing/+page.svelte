<script lang="ts">
	// ponytail: landing prototype with placeholder copy. Type sizes, breakpoints and grid copied from the
	// parallax-artist-portfolio demo; the hero is ours: plaster with an arched window that opens into the glass.
	import '@fontsource-variable/host-grotesk';
	import { MediaQuery } from 'svelte/reactivity';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import GlassBackdrop, { type GlassKey } from '#lib/glass/GlassBackdrop.svelte';
	import { presets } from '#lib/glass/renderer.js';

	// A random preset and pattern on every load.
	const names = Object.keys(presets);
	const p = presets[names[Math.floor(Math.random() * names.length)]];
	const keys: GlassKey[] = [{ ...p, at: 0, night: 0, lightCol: [1, 0.97, 0.9], light: [-0.8, 0.45] }];
	const seed = Math.floor(Math.random() * 100);

	// Placeholder photos live in static/placeholder (gitignored).
	const pieces = [
		{ src: 'teal-round', name: 'Teal round mirror' },
		{ src: 'sunset-window', name: 'Sunset window panel' },
		{ src: 'iridescent-mirror', name: 'Iridescent wave mirror' },
		{ src: 'blush-mirror', name: 'Blush puddle mirror' },
		{ src: 'ember-arch', name: 'Ember arch mirror' },
		{ src: 'blue-river', name: 'Blue river mirror' },
		{ src: 'garden-door', name: 'Garden door panel' }
	];

	// 1 column on phones, 2 from md, 3 from lg; pieces dealt round-robin so reading order stays left to right.
	const md = new MediaQuery('min-width: 768px', true);
	const lg = new MediaQuery('min-width: 1024px', true);
	const columns = $derived.by(() => {
		const n = lg.current ? 3 : md.current ? 2 : 1;
		return Array.from({ length: n }, (_, c) => pieces.filter((_, i) => i % n === c));
	});

	let scrollY = $state(0);
	let innerHeight = $state(1);
	let innerWidth = $state(1);

	// Scroll timing knobs:
	const ARCH_DONE = 0.45; // share of the first screen of scrolling it takes the arch to fill the screen
	const GRID_DELAY = 0; // extra t after the window covers the screen before the grid starts (negative = before)
	const GRID_ZOOM_FROM = 0.6; // grid size when it starts rising
	const GRID_ZOOM_DONE = 1; // share of the grid's rise at which it reaches full size (and stops growing)
	const GRID_FADE = 0.25; // share of the grid's rise it takes to fade in

	// The hero is pinned for one screen of scrolling; t runs 0..1 over it.
	const t = $derived(Math.min(Math.max(scrollY / innerHeight, 0), 1));


	// Smaller pieces on phones so the arch shows real stained glass; they shrink further as the arch opens.
	const extra = $derived({
		u_seed: seed,
		u_streak: p.streak,
		u_rough: p.rough,
		u_leadCol: p.solder ? [0.62, 0.61, 0.6] : [0.13, 0.12, 0.11],
		u_scale: p.scale * (md.current ? 1 : 1.8) * (1 + 0.8 * t)
	});

	// The arch grows from its spot until it covers the screen, done at ARCH_DONE so the grid can rise into it.
	// Real width/height (not a transform) keeps the lead 6px.
	function archAt(t: number) {
		const W = innerWidth, H = innerHeight;
		const h0 = md.current ? Math.min(0.78 * H, (0.42 * W) / 0.75) : Math.min(0.42 * H, (0.8 * W) / 0.75);
		const c0 = md.current ? [0.75 * W, 0.5 * H] : [0.5 * W, 80 + h0 / 2];
		const h1 = Math.max(2.6 * H, (1.5 * W) / 0.75); // big enough that even the dome clears the corners
		const a = Math.min(t / ARCH_DONE, 1);
		const e = a * a; // starts slow, then opens up
		const h = h0 + (h1 - h0) * e;
		return { h, w: 0.75 * h, x: c0[0] + (W / 2 - c0[0]) * e, y: c0[1] + (H / 2 + 0.2 * h1 - c0[1]) * e };
	}
	const arch = $derived.by(() => {
		const { h, w, x, y } = archAt(t);
		// The plaster is the screen with this arch cut out (even-odd hole).
		const l = x - w / 2, r = x + w / 2, top = y - h / 2, b = y + h / 2, rad = w / 2;
		const clip = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0Z M${l} ${b}V${top + rad}A${rad} ${rad} 0 0 1 ${r} ${top + rad}V${b}Z")`;
		return { h, w, x, y, clip };
	});

	// The first t at which the arch shape covers all four screen corners: from here you only see glass.
	const tCover = $derived.by(() => {
		const W = innerWidth, H = innerHeight;
		for (let i = 0; i <= 100; i++) {
			const { h, w, x, y } = archAt(i / 100);
			const domeY = y - h / 2 + w / 2, rad = w / 2;
			const sides = x - w / 2 <= 0 && x + w / 2 >= W && y + h / 2 >= H;
			const corners = domeY <= 0 || (Math.hypot(x, domeY) <= rad && Math.hypot(W - x, domeY) <= rad);
			if (sides && corners) return i / 100;
		}
		return ARCH_DONE;
	});

	// Rise curve: 0 -> 1 over u, starting at rest and ending at speed m, so it hands over to normal
	// scrolling without a speed jump.
	const rise = (u: number, m: number) => (m - 2) * u ** 3 + (3 - m) * u ** 2;

	// The grid is laid out with its top one screen down; its natural top on screen is H * (1 - t) during the pin.
	// Pick where its (unscaled) top should be (Y), a scale k around screen point O, and solve the CSS transform.
	// After the window covers the screen the grid rises and grows from GRID_ZOOM_FROM, as if you fly through
	// the window toward it.
	const grid = $derived.by(() => {
		const W = innerWidth, H = innerHeight;
		const start = Math.min(Math.max(tCover + GRID_DELAY, 0), 0.95);
		const u = Math.min(Math.max((t - start) / (1 - start), 0), 1);
		const g = rise(u, 1 - start);
		const Y = H * (1 - g);
		const z = Math.min(u / GRID_ZOOM_DONE, 1);
		const k = GRID_ZOOM_FROM + (1 - GRID_ZOOM_FROM) * (1 - (1 - z) ** 2); // eases out into full size
		const left = (W - Math.min(W, 1365)) / 2;
		return {
			transform: `translateY(${Y - H * (1 - t)}px) scale(${k})`,
			origin: `${W / 2 - left}px 0px`, // grows from its top centre
			opacity: Math.min(1, u / GRID_FADE)
		};
	});

	// Limewash plaster: soft darker clouds from SVG noise, rendered once as a tile and multiplied over the plaster colour.
	const limewash = `url("data:image/svg+xml,${encodeURIComponent(
		"<svg xmlns='http://www.w3.org/2000/svg' width='512' height='512'><filter id='f' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.0025' numOctaves='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.36 0 0 0 0 0.3 0.7 0 0 0 -0.35'/></filter><rect width='100%' height='100%' filter='url(#f)'/></svg>"
	)}")`;
</script>

<svelte:window bind:scrollY bind:innerHeight bind:innerWidth />

<GlassBackdrop {keys} {extra} />

<div class="font-['Host_Grotesk_Variable',sans-serif] text-[#121211]">
	<!-- difference blend keeps the header readable on both glass and plaster -->
	<header class="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-6 text-white mix-blend-difference md:px-10">
		<a href="/lab/landing" class="text-lg font-medium tracking-[3px] uppercase transition-opacity hover:opacity-60">T.</a>
		<button aria-label="Open menu" class="transition-opacity hover:opacity-60"><MenuIcon size={24} strokeWidth={1.5} /></button>
	</header>

	<main>
		<!-- pinned for one screen: the arch opens up until you're inside the glass while the grid rises into it -->
		<section class="relative h-[200vh]">
			<div class="sticky top-0 h-screen overflow-hidden">
				<div
					class="absolute inset-0 bg-background bg-blend-multiply"
					style:background-image={limewash}
					style:clip-path={arch.clip}
				></div>
				<!-- lead frame, with a soft inner shadow so the window sits in the wall -->
				<div
					class="came absolute -translate-1/2 rounded-t-full shadow-[inset_0_14px_28px_-8px_rgb(0_0_0/0.35)] [--came-width:6px]"
					style:left="{arch.x}px"
					style:top="{arch.y}px"
					style:width="{arch.w}px"
					style:height="{arch.h}px"
				></div>

				<div
					class={['relative z-10 flex h-full flex-col items-center justify-end px-[7%] pb-24 text-center md:w-1/2 md:items-start md:text-left md:justify-center md:pb-0 md:pl-[8vw]', t > 0.4 && 'pointer-events-none']}
					style:opacity={Math.max(0, 1 - t * 2.5)}
					style:transform="translateY({-t * 80}px)"
				>
					<h1 class="py-[2vw] text-[clamp(2rem,6.5vw,4.5rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">Tessa Stained Glass</h1>
					<div class="mt-[18px] mb-[26px] h-px w-3 bg-current md:mb-[30px] lg:mb-[38px]"></div>
					<h2 class="mb-[26px] max-w-[390px] text-[19px] leading-[132%] font-medium uppercase md:mb-[30px] md:max-w-[450px] md:text-[20px] lg:mb-[36px] lg:max-w-[490px] lg:text-[24px]">
						Mirrors, windows &amp; commissions
					</h2>
					<a
						href="mailto:hello@example.com"
						class="rounded-full px-[36px] py-[18px] text-[15px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-[#121211] hover:text-background lg:px-[40px] lg:py-[20px] lg:text-[16px]"
					>
						Let's connect
					</a>
				</div>

				<div class={['absolute bottom-[30px] left-1/2 flex -translate-x-1/2 flex-col items-center transition-opacity duration-500', scrollY > 20 && 'pointer-events-none opacity-0']}>
					<div class="h-[26px] w-px bg-current"></div>
					<span class="mt-3 text-[13px] leading-[120%] font-medium uppercase">Scroll</span>
				</div>
			</div>
		</section>

		<!-- pulled up a full screen; the transform from `grid` places it during the pin -->
		<section
			class="relative z-10 mx-auto w-full max-w-[1365px]"
			style:margin-top="-100vh"
			style:margin-bottom="4vw"
			style:transform={grid.transform}
			style:transform-origin={grid.origin}
			style:opacity={grid.opacity}
		>
			<div class="flex">
				{#each columns as col, c (c)}
					<div class="flex min-w-0 flex-1 flex-col gap-[40px] px-[20px]">
						{#each col as pc (pc.src)}
							<a href="#{pc.src}" class="block shadow-2xl">
								<!-- ponytail: max-h crops very tall pieces (garden door); drop it once real photos are in -->
								<img src="/placeholder/{pc.src}.jpg" alt={pc.name} class="max-h-[80vh] w-full object-cover transition-opacity duration-300 hover:opacity-90" />
							</a>
						{/each}
					</div>
				{/each}
			</div>
		</section>
	</main>

</div>
