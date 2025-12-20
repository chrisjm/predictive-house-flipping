<script lang="ts">
	import { Heart } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	let { children } = $props<{
		children?: Snippet;
	}>();
</script>

<div class="px-3 py-2 text-center text-xs text-gray-500 dark:text-gray-400" data-tour="tour-outro">
	<span
		>Built with <Heart class="mb-1 inline-block fill-red-500 stroke-none" size={16} /> using
	</span>
	<a href="http://svelte.dev" target="_blank" class="underline hover:text-blue-500">SvelteKit</a>,
	<a href="https://leafletjs.com/" target="_blank" class="underline hover:text-blue-500">Leaflet</a
	>,
	<a href="https://d3js.org" target="_blank" class="underline hover:text-blue-500">D3.js</a>,
	<a href="https://layerchart.com/" target="_blank" class="underline hover:text-blue-500"
		>LayerChart</a
	>, and
	<a href="https://svelte-ux.techniq.dev/" target="_blank" class="underline hover:text-blue-500"
		>Svelte-UX</a
	>
	{@render children?.()}
</div>
