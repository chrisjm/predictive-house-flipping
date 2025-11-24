<script lang="ts">
	import { theme, toggleTheme } from '$lib/stores/themeStore.svelte';
</script>

<!-- Credit: Mostly Claude Sonnet 4.5, but with edits -->
<button
	onclick={toggleTheme}
	class="relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-800 {theme.value ===
	'light'
		? 'bg-gray-300'
		: 'bg-blue-600'}"
	role="switch"
	aria-checked={theme.value === 'dark'}
	aria-label="Toggle theme"
>
	<span class="absolute left-1.5 text-[0.6rem]">☀️</span>
	<span class="absolute right-1.5 text-[0.6rem]">🌙</span>

	<span
		class="relative inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform {theme.value ===
		'light'
			? 'translate-x-1'
			: 'translate-x-6'}"
	>
	</span>
</button>
