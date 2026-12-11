<script lang="ts" module>
	export type GlassKey = {
		/** Story position 0..1: section index + fraction, divided by (sections - 1). */
		at: number;
		style: number; palette: string; scale: number; lead: number; clear: number;
		/** x: fraction of half the screen width (-1..1), y: uv units. */
		light: number[];
		warp: number; lightCol: number[]; night: number; glow: number;
	};
</script>

<script lang="ts">
	// Fixed full-screen glass behind the page. Scroll position over the direct children of
	// `container` picks a point between keys; everything blends, style changes swap piece by piece.
	import { onMount } from 'svelte';
	import { runGlass, palettes, hex, type Uniforms } from './renderer.js';
	import { theme } from '#lib/theme.svelte.js';

	// `extra`: uniforms that override the defaults below (seed, streak, roughness, lead colour).
	let { keys, container, extra = {} }: { keys: GlassKey[]; container?: HTMLElement; extra?: Uniforms } = $props();

	let progress = 0;
	let mouse: number[] | null = null; // only set by a real mouse, so touch keeps the scripted light
	let lit: number[] | null = null; // the light, eased toward the mouse

	const mix = (a: number, b: number, t: number) => a + (b - a) * t;
	const mixArr = (a: number[], b: number[], t: number) => a.map((v, i) => mix(v, b[i], t));

	function sample(x: number) {
		let i = 0;
		while (i < keys.length - 2 && x > keys[i + 1].at) i++;
		const a = keys[i], b = keys[i + 1] ?? a;
		const r = b === a ? 0 : Math.min(Math.max((x - a.at) / (b.at - a.at), 0), 1);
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

	function onscroll() {
		if (!container) return;
		const secs = [...container.children] as HTMLElement[];
		const mid = innerHeight / 2;
		let pos = 0;
		secs.forEach((el, i) => {
			const r = el.getBoundingClientRect();
			if (r.top <= mid) pos = i + Math.min((mid - r.top) / r.height, 1);
		});
		progress = Math.min(pos / Math.max(secs.length - 1, 1), 1);
	}
	const onpointermove = (e: PointerEvent) => {
		if (e.pointerType === 'mouse')
			mouse = [(e.clientX - innerWidth / 2) / innerHeight, (innerHeight / 2 - e.clientY) / innerHeight];
	};

	let canvas: HTMLCanvasElement;
	onMount(() => {
		const stop = runGlass(canvas, () => {
			const s = sample(progress);
			// dark mode: a window at night, lit from inside by a warm lamp
			if (theme.dark) {
				s.u_night = Math.max(s.u_night as number, 0.5); // even warm room light across all the glass, plus the candle spot
				s.u_light = [0.35, 0.1]; // candle right of centre, near the hero window (the mouse moves it on desktop)
				s.u_lightCol = [1, 0.6, 0.25]; // warm candle yellow
				s.u_glow = 0.6;
			}
			s.u_light = [(s.u_light[0] * canvas.clientWidth) / canvas.clientHeight / 2, s.u_light[1]];
			// with a mouse the light follows the cursor (same units: offset from centre / screen height)
			if (mouse) {
				// snaps when close, so the light comes to rest and the glass stops redrawing
				lit = (lit ?? s.u_light).map((v, i) => (Math.abs(mouse![i] - v) < 1e-3 ? mouse![i] : v + (mouse![i] - v) * 0.12));
				s.u_light = lit;
			}
			return {
				...s, u_seed: 7, u_streak: 0.5, u_rough: 0.5, u_drift: 0,
				u_leadCol: [0.06, 0.055, 0.05], u_clearCol: [0.9, 0.93, 0.92], ...extra
			};
		});
		return stop ?? undefined;
	});
</script>

<svelte:window {onscroll} {onpointermove} />

<!-- 100lvh: stays the same size while a phone's browser bar slides away, so it never resizes mid-scroll -->
<canvas bind:this={canvas} class="fixed top-0 left-0 -z-10 h-lvh w-full"></canvas>
