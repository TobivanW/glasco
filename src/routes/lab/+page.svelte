<script lang="ts">
	// ponytail: design playground for picking the glass look; the shader is the reusable part
	import { onMount } from 'svelte';
	import { runGlass, palettes, hex } from '#lib/glass/renderer.js';

	const styles = ['Organic cells', 'Geometric arcs', 'Ribbons'];

	type Params = {
		style: number; palette: string; seed: number; scale: number; lead: number; clear: number;
		streak: number; rough: number; warp: number; glow: number; drift: number; solder: boolean;
	};
	const base = { seed: 7, streak: 0.6, rough: 0.5, glow: 1, drift: 0, solder: false };
	// Presets lifted from Tessa's actual pieces
	const presets: Record<string, Params> = {
		'Teal round mirror': { ...base, style: 0, palette: 'Teal', scale: 5, lead: 7, clear: 0.7, warp: 0.5 },
		'Sunset window': { ...base, style: 1, palette: 'Sunset window', scale: 2.2, lead: 8, clear: 0.35, warp: 0.05, streak: 0.3 },
		'Blue river': { ...base, style: 2, palette: 'Cobalt', scale: 3.5, lead: 7, clear: 0.5, warp: 0.3 },
		'Garden door': { ...base, style: 1, palette: 'Garden', scale: 1.6, lead: 6, clear: 0.45, warp: 0.02, rough: 1.2 },
		'Iridescent cells': { ...base, style: 0, palette: 'Iridescent', scale: 4, lead: 8, clear: 0.2, warp: 0.4, solder: true },
		'Ember arcs': { ...base, style: 1, palette: 'Ember', scale: 3, lead: 7, clear: 0.4, warp: 0.08 },
		'Blush ribbons': { ...base, style: 2, palette: 'Blush', scale: 2.5, lead: 8, clear: 0.15, warp: 0.5 },
		'Brand mosaic': { ...base, style: 0, palette: 'Brand', scale: 7, lead: 6, clear: 0.3, warp: 0.4 }
	};

	let p = $state<Params>({ ...presets['Teal round mirror'] });
	let followMouse = $state(true);
	let panelOpen = $state(true);
	let copied = $state(false);
	let failed = $state(false);
	let canvas: HTMLCanvasElement;
	let mouse = [0.3, 0.2];

	onMount(() => {
		const stop = runGlass(canvas, (t) => ({
			u_light: followMouse ? mouse : [0.45 * Math.cos(t * 0.25), 0.25 * Math.sin(t * 0.33)],
			u_style: p.style,
			u_seed: p.seed,
			u_scale: p.scale,
			u_lead: p.lead,
			u_clear: p.clear,
			u_streak: p.streak,
			u_rough: p.rough,
			u_warp: p.warp,
			u_glow: p.glow,
			u_drift: p.drift,
			u_pal: palettes[p.palette].flatMap(hex),
			u_leadCol: p.solder ? [0.62, 0.61, 0.6] : [0.13, 0.12, 0.11],
			u_clearCol: [0.9, 0.93, 0.92]
		}));
		if (!stop) failed = true;
		return stop ?? undefined;
	});

	function onpointermove(e: PointerEvent) {
		mouse = [(e.clientX - innerWidth / 2) / innerHeight, (innerHeight / 2 - e.clientY) / innerHeight];
	}

	async function copy() {
		await navigator.clipboard.writeText(JSON.stringify(p));
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
</script>

<svelte:window {onpointermove} />

<canvas bind:this={canvas} class="fixed inset-0 h-full w-full"></canvas>

{#if failed}
	<p class="fixed inset-0 grid place-items-center">WebGL2 isn't available in this browser.</p>
{/if}

<a href="/lab/scroll" class="came fixed bottom-4 right-4 rounded-xl bg-card/90 px-3 py-2 text-sm font-medium">Scroll story →</a>

<aside class="came fixed top-4 right-4 w-72 rounded-xl bg-card/90 text-sm shadow-xl backdrop-blur">
	<button class="flex w-full items-center justify-between p-3 font-semibold" onclick={() => (panelOpen = !panelOpen)}>
		Glass lab <span>{panelOpen ? '−' : '+'}</span>
	</button>

	{#if panelOpen}
		<div class="max-h-[80vh] space-y-4 overflow-y-auto px-3 pb-3">
			<div>
				<p class="mb-1 font-medium">Presets</p>
				<div class="flex flex-wrap gap-1">
					{#each Object.keys(presets) as name (name)}
						<button class="rounded-md border px-2 py-1 hover:bg-accent" onclick={() => (p = { ...presets[name], seed: p.seed })}>{name}</button>
					{/each}
				</div>
			</div>

			<div>
				<p class="mb-1 font-medium">Style</p>
				<div class="flex gap-1">
					{#each styles as s, i (s)}
						<button class={['flex-1 rounded-md border px-1 py-1', p.style === i && 'bg-primary text-primary-foreground']} onclick={() => (p.style = i)}>{s}</button>
					{/each}
				</div>
			</div>

			<div>
				<p class="mb-1 font-medium">Palette</p>
				<div class="grid grid-cols-2 gap-1">
					{#each Object.entries(palettes) as [name, cols] (name)}
						<button class={['flex items-center gap-1 rounded-md border p-1', p.palette === name && 'ring-2 ring-ring']} onclick={() => (p.palette = name)}>
							<span class="flex">{#each cols as c (c)}<span class="size-3" style:background={c}></span>{/each}</span>
							<span class="truncate text-xs">{name}</span>
						</button>
					{/each}
				</div>
			</div>

			{#each [['scale', 'Pieces (zoom)', 1, 12, 0.1], ['lead', 'Lead width', 1, 14, 0.5], ['clear', 'Clear glass', 0, 1, 0.01], ['streak', 'Streaks', 0, 1, 0.01], ['rough', 'Hammered', 0, 2, 0.01], ['warp', 'Hand-cut wobble', 0, 1.2, 0.01], ['glow', 'Light', 0, 2.5, 0.01], ['drift', 'Drift', 0, 0.2, 0.005]] as const as [key, label, min, max, step] (key)}
				<label class="block">
					<span class="flex justify-between"><span>{label}</span><span class="text-muted-foreground">{p[key]}</span></span>
					<input type="range" class="w-full accent-primary" {min} {max} {step} bind:value={p[key]} />
				</label>
			{/each}

			<div class="space-y-1">
				<label class="flex items-center gap-2"><input type="checkbox" bind:checked={p.solder} /> Silver solder instead of lead</label>
				<label class="flex items-center gap-2"><input type="checkbox" bind:checked={followMouse} /> Light follows cursor</label>
			</div>

			<div class="flex gap-2">
				<button class="flex-1 rounded-md bg-secondary px-2 py-1.5" onclick={() => (p.seed = Math.round(Math.random() * 100))}>Shuffle (seed {p.seed})</button>
				<button class="flex-1 rounded-md bg-primary px-2 py-1.5 text-primary-foreground" onclick={copy}>{copied ? 'Copied!' : 'Copy settings'}</button>
			</div>
		</div>
	{/if}
</aside>
