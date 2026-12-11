<script lang="ts">
	// ponytail: throwaway token preview, delete once the real pages exist
	import { Button } from '#lib/components/ui/button/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Label } from '#lib/components/ui/label/index.js';

	// Full class names so Tailwind can see them.
	const glasses = ['glass-cobalt', 'glass-periwinkle', 'glass-teal', 'glass-emerald', 'glass-amber', 'glass-red', 'glass-blush', 'glass-opal', 'glass-clear'];
	let dark = $state(false);
</script>

<svelte:head><title>Styleguide</title><meta name="robots" content="noindex" /></svelte:head>

<main class={['min-h-screen bg-background p-10 text-foreground', dark && 'dark']}>
	<div class="mx-auto max-w-3xl space-y-10">
		<header class="flex items-center justify-between">
			<h1 class="text-3xl font-semibold">Glass tokens</h1>
			<Button variant="outline" onclick={() => (dark = !dark)}>{dark ? 'Day' : 'Night window'}</Button>
		</header>

		<section class="came grid grid-cols-3 gap-[3px] overflow-hidden rounded-xl bg-came">
			{#each glasses as g (g)}
				<div class="{g} grid h-24 place-items-center text-sm font-medium text-lead">{g.slice(6)}</div>
			{/each}
		</section>

		<section class="flex flex-wrap gap-3">
			<Button>Commission a piece</Button>
			<Button variant="secondary">Secondary</Button>
			<Button variant="outline">Outline</Button>
			<Button variant="ghost">Ghost</Button>
			<Button variant="destructive">Remove</Button>
		</section>

		<section class="came max-w-sm space-y-2 rounded-xl bg-card p-6">
			<Label for="email">Email</Label>
			<Input id="email" placeholder="you@example.com" />
		</section>
	</div>
</main>
