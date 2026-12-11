<script lang="ts">
	// Logo + menu, shared by every page. The menu is a full-screen lead-coloured overlay (native <dialog>, so Esc
	// and focus handling come free) with the glass faintly showing through.
	import '@fontsource-variable/host-grotesk';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import { instagram } from '#lib/site.js';
	import { openContact } from '#lib/contact.svelte.js';
	import { theme, type Mode } from '#lib/theme.svelte.js';

	const modes: { mode: Mode; label: string }[] = [
		{ mode: 'auto', label: 'Auto' },
		{ mode: 'light', label: 'Day' },
		{ mode: 'dark', label: 'Night' }
	];

	// tiles: show the plaster tiles behind logo and menu. The home page turns them on once the window has filled the
	// screen (before that the header sits on plain plaster and needs none); other pages have glass behind from the start.
	let { tiles = true }: { tiles?: boolean } = $props();

	let menu: HTMLDialogElement;

	const home = resolve('/');
	const pillCls =
		'rounded-full px-[36px] py-[16px] text-[15px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-colors duration-300 hover:bg-[#f3efe7] hover:text-[#121211]';
	const links: { label: string; href?: string; action?: () => void; external?: boolean }[] = [
		{ label: 'Home', href: home },
		{ label: 'Work & shop', href: home + '#work' },
		{ label: 'About', href: resolve('/about') },
		{ label: 'Contact', action: openContact },
		{ label: 'Instagram', href: instagram, external: true }
	];

	// On the home page the logo scrolls back to the top instead of reloading.
	function toTop(e: MouseEvent) {
		if (page.url.pathname !== home) return;
		e.preventDefault();
		scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<!-- logo and menu sit on small plaster tiles, so they read over any glass or photo; the tiles pop in and out -->
<header class="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-4 font-['Host_Grotesk_Variable',sans-serif] text-foreground md:px-8 md:py-6">
	<a
		href={home}
		onclick={toTop}
		class="group pointer-events-auto relative grid size-11 place-items-center text-lg font-semibold tracking-[2px]"
	>
		{@render tile()}
		<span class="relative translate-x-[1px]">T.</span>
	</a>
	<button
		aria-label="Open menu"
		onclick={() => menu.showModal()}
		class="group pointer-events-auto relative grid size-11 place-items-center"
	>
		{@render tile()}
		<MenuIcon size={22} strokeWidth={1.75} class="relative" />
	</button>
</header>

{#snippet tile()}
	<span
		class={[
			'absolute inset-0 plaster shadow-lg transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1.3)] group-hover:scale-105',
			!tiles && 'scale-50 opacity-0'
		]}
	></span>
{/snippet}

<dialog
	bind:this={menu}
	closedby="any"
	onclick={(e) => e.target === e.currentTarget && e.currentTarget.close()} // closedby fallback for Safari: tap outside closes
	class="overlay m-0 h-dvh max-h-none w-screen max-w-none bg-[#121211]/92 font-['Host_Grotesk_Variable',sans-serif] text-[#f3efe7] backdrop-blur-sm backdrop:bg-transparent"
>
	<button
		onclick={() => menu.close()}
		class="absolute top-6 right-6 text-[13px] font-medium tracking-[1.85px] uppercase transition-opacity hover:opacity-60 md:right-10"
	>
		Close
	</button>
	<nav class="flex h-full flex-col items-center justify-center gap-6">
		{#each links as l, i (l.label)}
			<!-- Contact opens the contact modal; the rest are links -->
			{#if l.action}
				<button onclick={() => (menu.close(), l.action?.())} style:--i={i} class="rise {pillCls}">{l.label}</button>
			{:else}
				<a
					href={l.href}
					target={l.external ? '_blank' : undefined}
					rel={l.external ? 'noreferrer' : undefined}
					onclick={() => menu.close()}
					style:--i={i}
					class="rise {pillCls}"
				>
					{l.label}
				</a>
			{/if}
		{/each}

		<!-- theme override: Auto follows the browser -->
		<div role="radiogroup" aria-label="Theme" class="rise mt-10 flex gap-1 rounded-full p-1 shadow-[inset_0_0_0_1px_rgb(243_239_231/0.3)]" style:--i={links.length}>
			{#each modes as m (m.mode)}
				<button
					role="radio"
					aria-checked={theme.mode === m.mode}
					onclick={() => (theme.mode = m.mode)}
					class={[
						'rounded-full px-4 py-2 text-[12px] font-medium tracking-[1.85px] uppercase transition-colors duration-300',
						theme.mode === m.mode ? 'bg-[#f3efe7] text-[#121211]' : 'opacity-60 hover:opacity-100'
					]}
				>
					{m.label}
				</button>
			{/each}
		</div>
	</nav>
</dialog>
