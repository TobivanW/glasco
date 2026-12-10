<script lang="ts">
	// Site-wide contact modal: full-screen sheet on phones, centred plaster modal on big screens. Opened with
	// openContact() from the hero, menu, about page and the intro above the grid.
	import '@fontsource-variable/host-grotesk';
	import { contact } from '#lib/contact.svelte.js';
	import ContactForm from '#lib/ContactForm.svelte';

	let dialog = $state<HTMLDialogElement>();
	$effect(() => {
		if (!dialog) return;
		if (contact.open && !dialog.open) dialog.showModal();
		if (!contact.open && dialog.open) dialog.close();
	});

	const label = 'text-[12px] font-medium tracking-[1.85px] uppercase';
</script>

<dialog
	bind:this={dialog}
	closedby="any"
	onclick={(e) => e.target === e.currentTarget && e.currentTarget.close()} // closedby fallback for Safari: tap outside closes
	onclose={() => (contact.open = false)}
	class="overlay plaster m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto font-['Host_Grotesk_Variable',sans-serif] text-foreground backdrop:bg-[#121211]/70 backdrop:backdrop-blur-sm md:m-auto md:h-fit md:max-h-[88vh] md:w-[600px] md:shadow-2xl"
>
	<button onclick={() => (contact.open = false)} class="{label} absolute top-6 right-6 z-10 transition-opacity hover:opacity-60">Close</button>
	<!-- re-created on every open so the form starts fresh -->
	{#if contact.open}
		<div class="p-8 md:p-12">
			<div class="rise">
				<p class={label}>Contact</p>
				<div class="mt-[18px] mb-[26px] h-px w-3 bg-current"></div>
				<h2 class="text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[1.05] font-medium tracking-[0.02em] text-balance uppercase">Let's make something</h2>
				<p class="mt-4 max-w-[460px] text-[16px] leading-relaxed opacity-80">
					Tell me about your idea, your space or a question. Links and pictures of things you love help a lot.
				</p>
			</div>
			<div class="rise mt-10" style:--i={1}>
				<ContactForm />
			</div>
		</div>
	{/if}
</dialog>
