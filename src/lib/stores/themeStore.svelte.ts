import { browser } from '$app/environment';

export const LOCAL_STORAGE_THEME_ID = 'nudibranch-theme';

function getInitialTheme() {
	// Handle when testing / server
	if (!browser) {
		return 'light';
	}

	const storedTheme = localStorage.getItem(LOCAL_STORAGE_THEME_ID);
	if (storedTheme) {
		return storedTheme as 'light' | 'dark';
	}

	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// State variable we use around the app
export const theme = $state({ value: getInitialTheme() });

export function toggleTheme() {
	theme.value = theme.value === 'light' ? 'dark' : 'light';
}
