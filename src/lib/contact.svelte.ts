// Opens the site-wide contact modal (ContactDialog, mounted in +layout.svelte) from anywhere.
export const contact = $state({ open: false });
export const openContact = () => (contact.open = true);

export type Intent = 'commission' | 'reserve' | 'question';
