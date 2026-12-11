<script lang="ts">
	// ponytail: landing prototype with placeholder copy. Type sizes, breakpoints and grid copied from the
	// parallax-artist-portfolio demo; the hero is ours: plaster with an arched window that opens into the glass.
	import '@fontsource-variable/host-grotesk';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { MediaQuery } from 'svelte/reactivity';
	import { asset } from '$app/paths';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import PieceDialog from '#lib/PieceDialog.svelte';
	import { openContact } from '#lib/contact.svelte.js';
	import { resolve } from '$app/paths';
	import GlassBackdrop, { type GlassKey } from '#lib/glass/GlassBackdrop.svelte';
	import { presets } from '#lib/glass/renderer.js';
	import Meta from '#lib/Meta.svelte';
	import { page } from '$app/state';
	import { abs, siteName, siteDescription, email, instagram, pieceStatus, type Piece } from '#lib/site.js';

	// Geometric arcs only, low wobble; a random colour combo and pattern on every load.
	const combos = ['Amber & teal', 'Cobalt & gold', 'Rose & sage', 'Plum & ochre', 'Ruby & blue', 'Moss & honey', 'Sunset window', 'Ember'];
	const p = { ...presets['Ember arcs'], palette: combos[Math.floor(Math.random() * combos.length)], warp: 0.02 };
	const keys: GlassKey[] = [{ ...p, at: 0, night: 0, lightCol: [1, 0.97, 0.9], light: [-0.8, 0.45] }];
	const seed = Math.floor(Math.random() * 100);

	// Also the piece pages (/pieces/[slug]): this page with `piece` open.
	let { data }: { data: { pieces: Piece[]; piece?: Piece } } = $props();
	const pieces = $derived(data.pieces);
	// svelte-ignore state_referenced_locally
	let open = $state<number | null>(data.piece ? data.pieces.indexOf(data.piece) : null); // index of the piece shown in the detail overlay
	const current = $derived(open === null ? null : pieces[open]);

	// schema.org for search engines and AI crawlers: Tessa, and every piece (priced = Product with an offer).
	const home = $derived(abs(resolve('/'), page.url));
	const tessa = $derived({ '@id': home + '#tessa' });
	const pieceUrl = (pc: Piece) => abs(resolve('/pieces/[slug]', { slug: pc.slug }), page.url);
	const item = (pc: Piece) => ({
		'@type': pc.price ? 'Product' : 'VisualArtwork',
		name: pc.name,
		description: pc.about,
		image: abs(asset(pc.src), page.url),
		url: pieceUrl(pc),
		...(pc.price
			? { brand: { '@type': 'Brand', name: siteName }, offers: { '@type': 'Offer', price: pc.price, priceCurrency: 'EUR', availability: 'https://schema.org/' + (pc.sold ? 'SoldOut' : 'InStock'), url: pieceUrl(pc) } }
			: { creator: tessa, artMedium: 'Stained glass', artform: pc.kind.split(',')[0] })
	});
	const ld = $derived(current ? { '@context': 'https://schema.org', ...item(current) } : {
		'@context': 'https://schema.org',
		'@graph': [
			{ '@type': 'Person', '@id': home + '#tessa', name: 'Tessa', jobTitle: 'Stained-glass artist', url: home, image: abs(asset('placeholder/tessa.webp'), page.url), email: 'mailto:' + email, sameAs: [instagram] },
			{ '@type': 'WebSite', name: siteName, url: home, description: siteDescription, author: tessa },
			{
				'@type': 'ItemList',
				name: 'Stained-glass pieces',
				itemListElement: pieces.map((pc, i) => ({ '@type': 'ListItem', position: i + 1, item: item(pc) }))
			}
		]
	});

	// A piece page opens over the grid, not over the hero.
	onMount(() => data.piece && scrollTo(0, lvh?.clientHeight ?? innerHeight));

	// Smooth scroll we can pace: the browser's own is over in half a second, too quick to see the window open. Eases
	// in and out, longer for longer trips; stops as soon as you scroll yourself; jumps straight there with reduced motion.
	let glideId = 0;
	function glide(top: number) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return scrollTo(0, top);
		const id = ++glideId, from = scrollY, t0 = performance.now();
		const ms = Math.min(Math.max(600 + Math.abs(top - from) * 0.5, 900), 2000);
		const stop = () => glideId++;
		addEventListener('wheel', stop, { once: true, passive: true });
		addEventListener('touchstart', stop, { once: true, passive: true });
		const step = (now: number) => {
			if (id !== glideId) return;
			const k = Math.min((now - t0) / ms, 1);
			scrollTo(0, from + (top - from) * (k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2));
			if (k < 1) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	}

	// #work ("See the work" in the hero, the menu, the about page) glides through the opening window down to the grid;
	// #<slug> glides on to that piece in the grid (its page is /pieces/<slug>). Measured once the photos above it are in
	// (they set the heights), with offsetTop, which ignores the grid's rise transform: where the piece sits once the
	// grid has settled. 96px keeps it clear of the header. `load`: arriving from elsewhere, the browser may have
	// jumped to the anchor already, so start from the top.
	async function toHash(hash: string, load = false) {
		const el = hash === 'work' || pieces.some((pc) => pc.slug === hash) ? document.getElementById(hash) : null;
		if (!el) return false;
		if (load && scrollY < innerHeight) scrollTo(0, 0);
		const wait = load && new Promise((r) => setTimeout(r, 300));
		await Promise.all([...document.querySelectorAll<HTMLImageElement>('#work img')].map((img) => img.decode().catch(() => {})));
		let top = 0;
		for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
		await wait;
		glide(hash === 'work' ? innerHeight : top - 96);
		return true;
	}
	afterNavigate(({ to }) => to?.url.hash && toHash(to.url.hash.slice(1), true));
	// Links to #work or #<slug> on this page glide every time, also when the address already ends in that hash.
	// Capture phase: before SvelteKit's own link handling sees the click.
	function onclick(e: MouseEvent) {
		const a = (e.target as Element).closest?.('a');
		if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		const url = new URL(a.href);
		const hash = url.hash.slice(1);
		if (url.pathname !== location.pathname || !(hash === 'work' || pieces.some((pc) => pc.slug === hash))) return;
		e.preventDefault();
		toHash(hash);
	}

	// 1 column on phones, 2 from md, 3 from lg; pieces dealt round-robin so reading order stays left to right.
	const md = new MediaQuery('min-width: 768px', true);
	const lg = new MediaQuery('min-width: 1024px', true);
	const columns = $derived.by(() => {
		const n = lg.current ? 3 : md.current ? 2 : 1;
		return Array.from({ length: n }, (_, c) => pieces.filter((_, i) => i % n === c));
	});

	let scrollY = $state(0);
	// The full screen height (100lvh, as if the phone's browser bar were hidden), not window.innerHeight: it doesn't
	// change while the bar slides away on scroll, so nothing recalculates or resizes mid-scroll.
	let innerHeight = $state(1);
	let lvh = $state<HTMLElement>(); // read directly where the binding may not have run yet (on load)
	let innerWidth = $state(1);

	const heroPill =
		'rounded-full px-[36px] py-[18px] text-[15px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-foreground hover:text-background lg:px-[40px] lg:py-[20px] lg:text-[16px]';

	// Scroll timing knobs:
	const ARCH_DONE = 0.45; // share of the first screen of scrolling it takes the arch to fill the screen
	// Glass piece size in the hero window: higher = smaller pieces, more of the pattern visible (zoomed out).
	const GLASS_DESKTOP = 1.7;
	const GLASS_PHONE = 1.7;
	// Phones: pieces keep the same size in px as on a PHONE_REF-tall screen, so small phones show fewer pieces
	// instead of smaller ones (the lead lines are fixed px and would crowd them).
	const PHONE_REF = 844;
	const LEAD_PHONE = 5; // lead line width on phones in px (desktop uses the preset's, 7)
	// How the pieces change while the window opens: negative = zoom in, bigger pieces (-0.4 = 40% fewer by the time it
	// fills the screen), so the grid sits on big calm glass like the about page's, not a busy small pattern.
	const GLASS_ZOOM_DESKTOP = -0.4;
	const GLASS_ZOOM_PHONE = -0.4;
	const GRID_KICK = 2; // how fast the grid enters right after the window is gone (1 = steady, higher = snappier)
	const GRID_DELAY = 0; // extra t after the window covers the screen before the grid starts (negative = before)
	const GRID_ZOOM_FROM = 0.92; // grid size when it starts rising
	const GRID_ZOOM_DONE = 1; // share of the grid's rise at which it reaches full size (and stops growing)
	const GRID_FADE = 0.25; // share of the grid's rise it takes to fade in

	// The hero is pinned for one screen of scrolling; t runs 0..1 over it.
	const t = $derived(Math.min(Math.max(scrollY / innerHeight, 0), 1));


	// The arch grows from its spot until it covers the screen, done at ARCH_DONE so the grid can rise into it.
	// Real width/height (not a transform) keeps the lead 6px.
	function archAt(t: number) {
		const W = innerWidth, H = innerHeight;
		const h0 = md.current ? Math.min(0.78 * H, (0.42 * W) / 0.75) : Math.min(0.4 * H, (0.8 * W) / 0.75);
		const c0 = md.current ? [0.75 * W, 0.5 * H] : [0.5 * W, 72 + h0 / 2];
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

	// The growing window pushes the hero text out of its way once its edge reaches it, keeping a small gap:
	// left on desktop (the arch sits to the right), down on phones (the arch sits above). It fades as it goes.
	let heroText = $state<HTMLElement>();
	let textBox = $state({ right: 0, top: 0 }); // where the text sits when not pushed
	$effect(() => {
		const el = heroText;
		if (!el) return;
		// measured after layout settles (padding/size changes on resize or the phone/desktop switch), minus the push.
		// Relative to the pinned hero, not the screen: a phone's address bar resizes the page while you're down in the
		// grid, and a screen-relative top from there pushed the text out of view once you scrolled back up.
		const measure = () => {
			const range = document.createRange();
			range.selectNodeContents(el);
			const r = range.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform);
			const box = el.parentElement!.getBoundingClientRect();
			textBox = { right: r.right - box.left - m.m41, top: r.top - box.top - m.m42 };
		};
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	});
	const heroPush = $derived.by(() => {
		const a = archAt(t), gap = 32;
		if (md.current) return `translateX(${Math.min(0, a.x - a.w / 2 - gap - textBox.right)}px)`;
		return `translateY(${Math.max(0, a.y + a.h / 2 + gap - textBox.top)}px)`;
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

	// Smaller pieces on phones so the arch shows real stained glass; they shrink further as the arch opens.
	const extra = $derived({
		u_seed: seed,
		u_streak: p.streak,
		u_rough: p.rough,
		u_leadCol: p.solder ? [0.62, 0.61, 0.6] : [0.13, 0.12, 0.11],
		...(md.current ? {} : { u_lead: LEAD_PHONE }),
		u_scale: p.scale * (md.current ? GLASS_DESKTOP : (GLASS_PHONE * innerHeight) / PHONE_REF) * (1 + (md.current ? GLASS_ZOOM_DESKTOP : GLASS_ZOOM_PHONE) * Math.min(t / tCover, 1)) // stops once the window frame has left the screen
	});

	// Rise curve: 0 -> 1 over u (Hermite). Starts fast (GRID_KICK x the average speed) so the photos come in as soon as
	// the window is gone, and ends at speed m so it hands over to normal scrolling without a jump.
const rise = (u: number, m: number) =>
		(u ** 3 - 2 * u ** 2 + u) * GRID_KICK + (-2 * u ** 3 + 3 * u ** 2) + (u ** 3 - u ** 2) * m;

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
</script>

<svelte:window onhashchange={() => toHash(location.hash.slice(1))} onclickcapture={onclick} bind:scrollY bind:innerWidth />
<div class="pointer-events-none invisible fixed top-0 h-lvh w-0" bind:this={lvh} bind:clientHeight={innerHeight}></div>

{#if current}
	<Meta
		title="{current.name} | {siteName}"
		description="{current.about} {pieceStatus(current)}."
		image={resolve('/og/[slug].png', { slug: current.slug })}
		{ld}
	/>
{:else}
	<Meta title="{siteName}: handmade mirrors, windows & commissions" description={siteDescription} {ld} />
{/if}
<GlassBackdrop {keys} {extra} />

<div class="font-['Host_Grotesk_Variable',sans-serif] text-foreground">
	<!-- tiles come in once the growing window reaches the header; before that it sits on plain plaster -->
	<SiteHeader tiles={archAt(t).y - archAt(t).h / 2 < (md.current ? 68 : 60)} />

	<main>
		<!-- pinned for one screen: the arch opens up until you're inside the glass while the grid rises into it -->
		<section class="relative h-[200lvh]">
			<div class="sticky top-0 h-lvh overflow-hidden">
				<!-- own layer (will-change): the textured plaster is painted once, a scroll step only redraws the cut-out -->
				<div
					class="absolute inset-0 plaster will-change-transform"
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
					class={['relative z-10 flex h-svh flex-col items-center justify-center px-[7%] text-center md:w-1/2 md:items-start md:pl-[8vw] md:text-left', t > 0.4 && 'pointer-events-none']}
					style:padding-top={md.current ? null : `${archAt(0).h + 72 + 24}px`}
					style:padding-bottom={md.current ? null : '56px'}
					style:opacity={Math.max(0, 1 - t * 2.5)}
					style:transform={heroPush}
					bind:this={heroText}
				>
					<h1 class="py-[2vw] text-[clamp(2rem,6.5vw,4.5rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">Tessa Stained Glass</h1>
					<div class="mt-[18px] mb-[26px] h-px w-3 bg-current md:mb-[30px] lg:mb-[38px]"></div>
					<h2 class="mb-[26px] max-w-[390px] text-[19px] leading-[132%] font-medium uppercase md:mb-[30px] md:max-w-[450px] md:text-[20px] lg:mb-[36px] lg:max-w-[490px] lg:text-[24px]">
						Mirrors, windows &amp; commissions
					</h2>
					<!-- phones: stacked, same width, centred under the centred text; md+: side by side -->
					<div class="flex w-full max-w-[280px] flex-col gap-3 md:w-auto md:max-w-none md:flex-row">
						<a href="{resolve('/')}#work" data-sveltekit-noscroll class="{heroPill} text-center">See the work</a>
						<button onclick={openContact} class={heroPill}>Let's connect</button>
					</div>
				</div>

				<!-- the grid's top meets the top of the screen after one screen of scrolling; hidden on short phones,
				     where it would sit on the Let's connect button -->
				<button
					onclick={() => scrollTo({ top: innerHeight, behavior: 'smooth' })}
					class={['absolute bottom-[calc(100lvh-100svh+30px)] left-1/2 flex -translate-x-1/2 flex-col items-center transition-opacity duration-500 hover:opacity-60 max-md:[@media(max-height:700px)]:hidden', scrollY > 20 && 'pointer-events-none opacity-0']}
				>
					<span class="hidden h-[26px] w-px bg-current md:block"></span>
					<span class="text-[13px] leading-[120%] font-medium uppercase md:mt-3">Scroll</span>
				</button>
			</div>
		</section>

		<!-- pulled up a full screen; the transform from `grid` places it during the pin. Its own layer (will-change)
		     while it rises, so photos, plaster and shadows are painted once and only moved, not repainted per frame -->
		<section
			id="work"
			class="relative z-10 mx-auto w-full max-w-[1365px]"
			style:margin-top="-100lvh"
			style:margin-bottom="max(20px, 4vw)"
			style:transform={grid.transform}
			style:transform-origin={grid.origin}
			style:will-change={t < 1 ? 'transform, opacity' : null}
			style:opacity={grid.opacity}
		>
			<!-- ponytail: placeholder copy -->
			<div class="mx-[20px] mb-[40px] plaster px-[7%] py-16 shadow-2xl md:py-24">
				<p class="text-[13px] tracking-[1.85px] uppercase">Work &amp; shop</p>
				<div class="mt-[18px] mb-[26px] h-px w-3 bg-current md:mb-[30px]"></div>
				<div class="flex flex-col gap-8 md:flex-row md:items-end md:justify-between md:gap-16">
					<h2 class="max-w-[16ch] text-[clamp(1.75rem,4vw,3rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">
						Cut, leaded and soldered by hand
					</h2>
					<div class="flex max-w-[460px] flex-col gap-5 text-[17px] leading-relaxed md:text-[19px]">
						<p>
							Mirrors, window panels and suncatchers, each one made start to finish in my studio. Half of what you see
							here is for sale, half is here to show what's possible.
						</p>
						<p>
							Pieces with a price are finished and ready to take home. The rest show the shapes, colours and sizes I
							can make. See something you like? Let's make one for your own wall or window.
						</p>
						<div class="flex flex-wrap gap-3">
						<button
							onclick={openContact}
							class="rounded-full px-[32px] py-[16px] text-[14px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-foreground hover:text-background"
						>
							Contact
						</button>
						<a
							href={resolve('/about')}
							class="rounded-full px-[32px] py-[16px] text-[14px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-foreground hover:text-background"
						>
							About me
						</a>
						</div>
					</div>
				</div>
			</div>
			<div class="flex">
				{#each columns as col, c (c)}
					<div class="flex min-w-0 flex-1 flex-col gap-[40px] px-[20px]">
						{#each col as pc (pc.slug)}
							<!-- a real link, so crawlers and new tabs reach the piece page; a plain click opens the overlay -->
							<a
								id={pc.slug}
								href={resolve('/pieces/[slug]', { slug: pc.slug })}
								onclick={(e) => {
									if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
									e.preventDefault();
									open = pieces.indexOf(pc);
								}}
								class="group block w-full cursor-pointer plaster text-left shadow-2xl"
							>
								<!-- ponytail: max-h crops very tall pieces (garden door); drop it once real photos are in -->
								<img src={asset(pc.src)} alt={pc.name} decoding="async" class="max-h-[80vh] w-full object-cover transition-opacity duration-300 group-hover:opacity-90" />
								<span class="flex items-baseline justify-between gap-4 px-5 py-4 text-[15px]">
									<span class="font-medium">{pc.name}</span>
									{#if pc.sold}
										<span class="shrink-0 text-[12px] tracking-[1.85px] uppercase opacity-60">Sold</span>
									{:else if pc.price}
										<span class="shrink-0">€{pc.price}</span>
									{:else}
										<span class="shrink-0 text-[12px] tracking-[1.85px] uppercase opacity-60">Portfolio</span>
									{/if}
								</span>
							</a>
						{/each}
					</div>
				{/each}
			</div>
		</section>
	</main>

	<PieceDialog {pieces} bind:index={open} />

</div>
