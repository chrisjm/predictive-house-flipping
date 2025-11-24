<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/star_solid.svg';
	import { LOCAL_STORAGE_THEME_ID, theme } from '$lib/stores/themeStore.svelte';
	import { browser } from '$app/environment';

	let { children } = $props();

	// This runs whenever the theme state variable changes
	$effect(() => {
		// Only run when using a browser
		if (browser) {
			localStorage.setItem(LOCAL_STORAGE_THEME_ID, theme.value);

			if (theme.value === 'dark') {
				document.documentElement.classList.add('dark');
			} else {
				document.documentElement.classList.remove('dark');
			}
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children?.()}
