// Light/dark: follows the browser (prefers-color-scheme) unless the visitor picks one in the menu. The choice is kept
// in localStorage; app.html applies it before first paint so there's no flash of the wrong theme.
import { MediaQuery } from 'svelte/reactivity';

export type Mode = 'auto' | 'light' | 'dark';

const system = new MediaQuery('prefers-color-scheme: dark', false);

let mode = $state<Mode>('auto');
if (typeof localStorage !== 'undefined') mode = (localStorage.getItem('theme') as Mode) ?? 'auto';

export const theme = {
	get mode() {
		return mode;
	},
	set mode(m: Mode) {
		mode = m;
		if (m === 'auto') localStorage.removeItem('theme');
		else localStorage.setItem('theme', m);
	},
	get dark() {
		return mode === 'dark' || (mode === 'auto' && system.current);
	}
};

// Keep <html class="dark"> in step (system changes and menu picks).
if (typeof document !== 'undefined')
	$effect.root(() => {
		$effect(() => {
			document.documentElement.classList.toggle('dark', theme.dark);
		});
	});
