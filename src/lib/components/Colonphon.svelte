<script lang="ts">
	import { Heart } from 'lucide-svelte';

	let { showBorder = true, children } = $props<{
		showBorder?: boolean;
		children?: any;
	}>();
</script>

<div
	class="{showBorder
		? 'border-t border-gray-200 dark:border-gray-700'
		: ''} px-3 py-2 text-center text-xs text-gray-500 dark:text-gray-400"
	data-tour="tour-outro"
>
	<span
		>Built with <Heart
			class="mb-1 inline-block fill-red-500 stroke-gray-500"
			size={16}
			stroke="none"
		/> using
	</span>
	<a href="http://svelte.dev" target="_blank" class="underline hover:text-blue-500">SvelteKit</a>,
	<a href="https://layerchart.com/" target="_blank" class="underline hover:text-blue-500"
		>LayerChart</a
	>,
	<a href="https://svelte-ux.techniq.dev/" target="_blank" class="underline hover:text-blue-500"
		>Svelte-UX</a
	>, and
	<a href="https://d3js.org" target="_blank" class="underline hover:text-blue-500">D3.js</a>
	{@render children?.()}
</div>
