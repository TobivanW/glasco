<script lang="ts">
	import { resolve } from '$app/paths';
	// ponytail: design playground for picking the glass look; the shader is the reusable part
	import { onMount } from 'svelte';
	import { runGlass, palettes, presets, hex, type Params } from '#lib/glass/renderer.js';

	const styles = ['Organic cells', 'Geometric arcs', 'Ribbons'];

	let p = $state<Params>({ ...presets['Pebbles'] });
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
			u_leadCol: p.solder ? [0.62, 0.61, 0.6] : [0.06, 0.055, 0.05], // lead: same black as the site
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

<svelte:head><title>Lab</title><meta name="robots" content="noindex" /></svelte:head>

<svelte:window {onpointermove} />

<canvas bind:this={canvas} class="fixed inset-0 h-full w-full"></canvas>

{#if failed}
	<p class="fixed inset-0 grid place-items-center">WebGL2 isn't available in this browser.</p>
{/if}

<span class="fixed right-4 bottom-4 flex gap-2"><a href={resolve('/')} class="came rounded-xl bg-card/90 px-3 py-2 text-sm font-medium">Landing →</a><a href={resolve('/about')} class="came rounded-xl bg-card/90 px-3 py-2 text-sm font-medium">About →</a></span>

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
