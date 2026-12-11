<script lang="ts">
	import { asset, resolve } from '$app/paths';
	// ponytail: about page with lorem ipsum placeholder copy; the glass keys below drive the scroll story
	import GlassBackdrop, { type GlassKey } from '#lib/glass/GlassBackdrop.svelte';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import Meta from '#lib/Meta.svelte';
	import { openContact } from '#lib/contact.svelte.js';

	const day = [1, 0.97, 0.9], golden = [1, 0.78, 0.55], sunset = [1, 0.6, 0.42], lamp = [1, 0.82, 0.6];
	const window_ = { style: 1, palette: 'Sunset window', scale: 2.2, warp: 0.05, night: 0, glow: 1 };
	// Same window all the way down; only the colours change (Tessa: no morphing into other designs).
	const teal = { ...window_, palette: 'Teal', lead: 8, clear: 0.35 };
	const river = { ...window_, palette: 'Cobalt', lead: 8, clear: 0.35 };
	// 6 sections → section i starts at i / 5.
	const keys: GlassKey[] = [
		{ ...window_, at: 0, lead: 8, clear: 0.35, light: [-1.0, 0.45], lightCol: day },
		{ ...window_, at: 0.1, lead: 8, clear: 0.35, light: [-0.8, 0.4], lightCol: day },
		{ ...window_, at: 0.22, lead: 8, clear: 1, light: [-0.6, 0.35], lightCol: day }, // drains to clear glass
		{ ...window_, at: 0.3, lead: 8, clear: 1, light: [-0.4, 0.3], lightCol: day },
		{ ...window_, at: 0.4, lead: 8, clear: 0.35, light: [-0.2, 0.25], lightCol: day }, // colour seeps back
		{ ...window_, at: 0.48, lead: 3, clear: 0.35, light: [0.0, 0.2], lightCol: golden }, // lead thins to a hairline
		{ ...window_, at: 0.58, lead: 8, clear: 0.35, light: [0.2, 0.15], lightCol: golden }, // soldered back
		{ ...teal, at: 0.68, light: [0.5, 0.05], lightCol: golden }, // turns teal
		{ ...teal, at: 0.74, light: [0.6, 0], lightCol: sunset },
		{ ...river, at: 0.84, light: [0.6, -0.2], lightCol: sunset }, // then cobalt
		{ ...river, at: 0.94, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }, // night window
		{ ...river, at: 1, light: [0.0, 0], lightCol: lamp, night: 1, glow: 1.6 }
	];

	let main = $state<HTMLElement>();

	// Same plaster panels, labels and pills as the landing page.
	const panel = 'max-w-[560px] plaster px-7 py-10 shadow-2xl md:px-14 md:py-14';
	const label = 'text-[13px] font-medium tracking-[1.85px] uppercase';
	const pill =
		'rounded-full px-[36px] py-[18px] text-[15px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-foreground hover:text-background';

	// The story: each chapter sits over a stage of the glass changing behind it.
	// ponytail: placeholder photos from static/placeholder; swap for studio and process shots.
	const chapters: { label: string; title: string; side: string; img?: Parameters<typeof asset>[0] }[] = [
		{ label: 'Clear glass', title: 'It starts with a sheet of light', side: 'left', img: 'placeholder/sunset-window.webp' },
		{ label: 'The making', title: 'Cut, grind, foil, solder', side: 'right' },
		{ label: 'Style', title: 'Soft shapes, bold colour', side: 'left', img: 'placeholder/iridescent-mirror.webp' },
		{ label: 'Commissions', title: 'Made for your light', side: 'right', img: 'placeholder/garden-door.webp' }
	];
	const lorem =
		'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.';
</script>

<Meta
	title="About Tessa | Tessa Stained Glass"
	description="Meet Tessa, a stained-glass artist who cuts, foils and solders mirrors and windows by hand, and makes commissions to fit your space and light."
	image={asset('placeholder/tessa.webp')}
/>
<GlassBackdrop {keys} container={main} />
<SiteHeader />

<main bind:this={main} class="font-['Host_Grotesk_Variable',sans-serif] text-foreground">
	<section class="flex items-center justify-center px-4 pt-20 pb-10 md:min-h-screen md:px-6 md:pt-24 md:pb-12">
		<div class="flex max-w-[1000px] flex-col plaster shadow-2xl md:flex-row">
			<img src={asset('placeholder/tessa.webp')} alt="Tessa with one of her mirrors" class="max-h-[70vh] w-full object-cover md:w-[45%]" />
			<div class="flex flex-col justify-center px-7 py-10 md:px-14 md:py-12">
				<p class={label}>About</p>
				<div class="mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
				<h1 class="text-[clamp(2rem,5vw,3.75rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">Meet Tessa</h1>
				<p class="mt-6 text-[17px] leading-relaxed md:text-[19px]">
					Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna
					aliqua.
				</p>
				<p class="mt-10 {label} opacity-60">Scroll ↓</p>
			</div>
		</div>
	</section>

	{#each chapters as ch (ch.title)}
		<!-- compact: panels follow each other with a strip of glass between them (a little more air on phones) -->
		<section class={['flex items-center px-4 py-10 md:px-[8vw] md:py-8', ch.side === 'right' && 'justify-end']}>
			<div class="max-w-[560px] plaster shadow-2xl">
				{#if ch.img}
					<img src={asset(ch.img)} alt="" class="max-h-[55vh] w-full object-cover" />
				{/if}
				<div class="px-7 py-10 md:px-14 md:py-14">
				<p class={label}>{ch.label}</p>
				<div class="mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
				<h2 class="text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">{ch.title}</h2>
				<p class="mt-6 text-[17px] leading-relaxed">{lorem}</p>
				</div>
			</div>
		</section>
	{/each}

	<section class="flex items-center justify-center px-4 pt-10 pb-16 md:min-h-[70vh] md:px-6 md:py-8">
		<div class="{panel} text-center">
			<p class={label}>Work &amp; shop</p>
			<div class="mx-auto mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
			<h2 class="text-[clamp(1.75rem,4vw,3rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">Bring some light home</h2>
			<p class="mt-6 text-[17px] leading-relaxed">Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.</p>
			<div class="mt-10 flex flex-wrap justify-center gap-4">
				<!-- noscroll: the home page smooth-scrolls through the window to the grid itself -->
				<a href="{resolve('/')}#work" data-sveltekit-noscroll class={pill}>See the work</a>
				<button onclick={openContact} class={pill}>Start a commission</button>
			</div>
		</div>
	</section>
</main>
