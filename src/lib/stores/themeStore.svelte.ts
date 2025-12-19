import { browser } from '$app/environment';

export type Theme = 'light' | 'dark';

function getSystemTheme(): Theme {
	// Handle when testing / server
	if (!browser) {
		return 'light';
	}

	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// System theme only (no manual toggle, no localStorage)
export const theme = $state<{ value: Theme }>({ value: getSystemTheme() });

if (browser) {
	const media = window.matchMedia('(prefers-color-scheme: dark)');
	const update = () => {
		theme.value = media.matches ? 'dark' : 'light';
	};

	media.addEventListener('change', update);
}
