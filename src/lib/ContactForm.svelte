<script lang="ts">
	// One contact form for the whole site: general contact, commission ideas and reserving a piece.
	// Collects name, email, what it's about, the idea, inspiration links (Pinterest, Instagram posts…) and images.
	// Sends to `formEndpoint` when set; otherwise opens a pre-filled email (see site.ts).
	import XIcon from '@lucide/svelte/icons/x';
	import { email, formEndpoint, type Piece } from '#lib/site.js';
	import type { Intent } from '#lib/contact.svelte.js';
	import { compressImage } from '#lib/compress.js';

	let { piece, intent: initial = 'commission' }: { piece?: Piece; intent?: Intent } = $props();

	// svelte-ignore state_referenced_locally
	let intent = $state<Intent>(initial);
	let links = $state(['']);
	let images = $state<{ file: File; url: string }[]>([]);
	let status = $state<'idle' | 'sending' | 'sent' | 'error'>('idle');

	const intents: { value: Intent; label: string }[] = $derived(piece
		? [
				...(piece.price && !piece.sold ? [{ value: 'reserve' as const, label: 'Reserve it' }] : []), // portfolio and sold pieces can't be reserved
				{ value: 'commission', label: 'One like it' },
				{ value: 'question', label: 'A question' }
			]
		: [
				{ value: 'commission', label: 'A commission' },
				{ value: 'question', label: 'A question' }
			]);

	const MAX_IMAGES = 6;
	const MAX_BYTES = 24 * 1024 * 1024; // Forminit takes 25 MB per submission, all files together
	let tooBig = $state(false);
	let processing = $state(0); // images still being compressed
	async function addImages(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const picked = [...(input.files ?? [])].filter((f) => f.type.startsWith('image/') || /\.hei[cf]$/i.test(f.name));
		input.value = '';
		tooBig = false;
		processing += picked.length;
		for (const original of picked) {
			const file = await compressImage(original);
			processing--;
			if (images.length >= MAX_IMAGES) continue;
			if (images.reduce((n, im) => n + im.file.size, file.size) > MAX_BYTES) {
				tooBig = true;
				continue;
			}
			images.push({ file, url: URL.createObjectURL(file) });
		}
	}
	function removeImage(i: number) {
		URL.revokeObjectURL(images[i].url);
		images.splice(i, 1);
	}
	$effect(() => () => images.forEach((im) => URL.revokeObjectURL(im.url)));

	const subject = () =>
		piece
			? `${intent === 'reserve' ? 'Reserve' : intent === 'commission' ? 'A piece like' : 'Question about'}: ${piece.name}`
			: intent === 'commission'
				? 'Commission idea'
				: 'Question';

	let errorText = $state('');
	// Forminit error codes → what to tell the visitor (input is kept so they can fix and resend)
	const errors: Record<string, string> = {
		FI_SCHEMA_FORMAT_EMAIL: 'Please check your email address.',
		FI_FIELD_INVALID_PROPERTIES: 'Please check your name: letters, spaces and - . _ \' only.',
		TOO_MANY_REQUESTS: 'Please wait a few seconds and send again.',
		FORM_DISABLED: `The form is closed right now. Email me at ${email}.`,
		LIMIT_EXPIRED: `The form is closed right now. Email me at ${email}.`
	};

	async function send(e: SubmitEvent) {
		e.preventDefault();
		if (status === 'sending' || processing) return; // one submission at a time, and not while images are still shrinking
		const f = new FormData(e.currentTarget as HTMLFormElement);
		const ideas = intent === 'commission'; // links and images only belong to a commission idea
		const inspiration = ideas ? links.map((l) => l.trim()).filter(Boolean) : [];
		const files = ideas ? images : [];
		const page = piece ? location.href : '';

		if (!formEndpoint) {
			const body = [
				f.get('message') || '',
				inspiration.length ? `\nInspiration:\n${inspiration.join('\n')}` : '',
				files.length ? `\n(${files.length} image${files.length > 1 ? 's' : ''} to attach)` : '',
				page ? `\n${page}` : '',
				`\n${f.get('name')}\n${f.get('email')}`
			].join('\n');
			location.href = `mailto:${email}?subject=${encodeURIComponent(subject())}&body=${encodeURIComponent(body)}`;
			return;
		}

		// Forminit field names: fi-{blockType}-{name}; anything else is dropped. _gotcha is its spam honeypot.
		const data = new FormData();
		data.set('fi-text-subject', subject());
		data.set('fi-sender-fullName', String(f.get('name')));
		data.set('fi-sender-email', String(f.get('email')));
		data.set('fi-text-message', String(f.get('message') || '-'));
		if (inspiration.length) data.set('fi-text-inspiration', inspiration.join('\n'));
		if (page) data.set('fi-text-page', page); // text, not fi-url: that only takes https:// (fails on localhost)
		files.forEach((im) => data.append('fi-file-images[]', im.file));
		data.set('_gotcha', String(f.get('_gotcha') || ''));
		status = 'sending';
		errorText = '';
		// ponytail: plain fetch to Forminit's documented endpoint instead of their SDK package; same request.
		try {
			// Accept: without it Forminit answers with an HTML page instead of JSON
			const res = await fetch(formEndpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
			const json = await res.json().catch(() => null);
			if (json?.success === true) status = 'sent';
			else {
				console.error('Forminit', res.status, json);
				errorText = errors[json?.error] ?? '';
				status = 'error';
			}
		} catch (err) {
			console.error('Forminit', err);
			status = 'error';
		}
	}

	const label = 'text-[12px] font-medium tracking-[1.85px] uppercase';
	const field = 'w-full border-b border-current/30 bg-transparent py-2 text-[16px] outline-none placeholder:opacity-40 focus:border-current';
	const pill =
		'rounded-full px-[32px] py-[16px] text-[14px] leading-[120%] font-medium tracking-[1.85px] uppercase shadow-[inset_0_0_0_2px_currentColor] transition-all duration-300 hover:bg-foreground hover:text-background disabled:opacity-50';
</script>

{#if status === 'sent'}
	<div class="flex flex-col gap-3 py-6">
		<p class="text-[22px] font-medium uppercase">Thank you</p>
		<p class="text-[15px] leading-relaxed opacity-70">Your message is on its way. I'll get back to you by email.</p>
	</div>
{:else}
	<form onsubmit={send} class="@container flex flex-col gap-7">
		<!-- honeypot: hidden from people, bots fill it in and get flagged as spam -->
		<input name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

		<div role="radiogroup" aria-label="What is it about" class="flex flex-wrap gap-2">
			{#each intents as it (it.value)}
				<button
					type="button"
					role="radio"
					aria-checked={intent === it.value}
					onclick={() => (intent = it.value)}
					class={[
						'rounded-full px-4 py-2 text-[12px] font-medium tracking-[1.85px] uppercase transition-colors duration-300',
						intent === it.value ? 'bg-foreground text-background' : 'shadow-[inset_0_0_0_1px_currentColor] opacity-60 hover:opacity-100'
					]}
				>
					{it.label}
				</button>
			{/each}
		</div>

		<!-- side by side only when the form itself is wide (contact modal), stacked in the narrow piece column -->
		<div class="grid gap-7 @md:grid-cols-2">
			<label class="flex flex-col gap-1">
				<span class={label}>Name *</span>
				<input name="name" required autocomplete="name" class={field} placeholder="Your name" />
			</label>
			<label class="flex flex-col gap-1">
				<span class={label}>Email *</span>
				<input name="email" type="email" required autocomplete="email" class={field} placeholder="you@example.com" />
			</label>
		</div>

		<label class="flex flex-col gap-1">
			<span class={label}>{intent === 'commission' ? 'Your idea' : 'Message'}</span>
			<textarea
				name="message"
				rows="4"
				class="{field} resize-none"
				placeholder={intent === 'commission'
					? 'Where would it go, rough size, shapes and colours you love…'
					: intent === 'reserve'
						? 'Questions about the piece, pickup or delivery…'
						: 'What would you like to know?'}
			></textarea>
		</label>

		<!-- links and images only for ideas (commissions). Folds shut smoothly for the other choices (grid 1fr → 0fr),
		     so the modal glides to its new height instead of jumping or keeping empty space -->
		<div
			class={['-mb-7 grid transition-[grid-template-rows,opacity] duration-300 ease-out', intent === 'commission' ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0']}
			inert={intent !== 'commission'}
		>
			<div class="min-h-0 overflow-hidden">
			<div class="flex flex-col gap-7 pb-7">
			<fieldset class="flex flex-col gap-2">
				<legend class="{label} mb-1">Inspiration links</legend>
				{#each links, i (i)}
					<div class="flex items-center gap-2">
						<input type="url" bind:value={links[i]} class={field} placeholder="Pinterest, Instagram post, a website…" />
						{#if links.length > 1}
							<button type="button" aria-label="Remove link" onclick={() => links.splice(i, 1)} class="opacity-50 hover:opacity-100"><XIcon size={16} /></button>
						{/if}
					</div>
				{/each}
				{#if links.length < 5}
					<button type="button" onclick={() => links.push('')} class="{label} self-start opacity-60 hover:opacity-100">+ Add a link</button>
				{/if}
			</fieldset>

			<div class="flex flex-col gap-2">
				<span class={label}>Images</span>
				<div class="flex flex-wrap gap-2">
					{#each images as im, i (im.url)}
						<div class="relative size-16">
							<img src={im.url} alt={im.file.name} class="size-full object-cover shadow" />
							<button
								type="button"
								aria-label="Remove {im.file.name}"
								onclick={() => removeImage(i)}
								class="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-foreground text-background"
							>
								<XIcon size={12} />
							</button>
						</div>
					{/each}
					{#each { length: processing }, i (i)}
						<div class="size-16 animate-pulse bg-current/10" aria-label="Preparing image"></div>
					{/each}
					{#if images.length + processing < MAX_IMAGES}
						<label class="grid size-16 cursor-pointer place-items-center text-[22px] opacity-60 shadow-[inset_0_0_0_1px_currentColor] hover:opacity-100">
							+
							<input type="file" accept="image/*" multiple onchange={addImages} class="sr-only" />
						</label>
					{/if}
				</div>
				{#if tooBig}
					<p class="text-[13px] text-destructive">That's more than 25 MB of images in total; some were left out.</p>
				{/if}
				<p class="text-[13px] opacity-60">
					{formEndpoint
						? `Photos of your space or things you love, up to ${MAX_IMAGES}.`
						: 'Photos of your space or things you love. Your email app opens to send this; add the images there.'}
				</p>
			</div>
			</div>
			</div>
		</div>

		<div class="flex items-center gap-4">
			<button disabled={status === 'sending' || processing > 0} class="{pill} self-start">
				{status === 'sending' ? 'Sending…' : intent === 'reserve' ? 'Reserve this piece' : 'Send'}
			</button>
			{#if status === 'error'}
				<p class="text-[14px] text-destructive">{errorText || `That didn't go through. Try again, or email ${email}.`}</p>
			{/if}
		</div>
	</form>
{/if}
