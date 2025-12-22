<script lang="ts">
	import type { Snippet } from 'svelte';

	type TechLink = {
		name: string;
		href: string;
	};

	const defaultLinks: TechLink[] = [
		{ name: 'SvelteKit', href: 'http://svelte.dev' },
		{ name: 'Leaflet', href: 'https://leafletjs.com/' },
		{ name: 'D3.js', href: 'https://d3js.org' },
		{ name: 'LayerChart', href: 'https://layerchart.com/' },
		{ name: 'Svelte-UX', href: 'https://svelte-ux.techniq.dev/' }
	];

	let { children, links = defaultLinks }: { children?: Snippet; links?: TechLink[] } = $props();
	const techLinks = links.length ? links : defaultLinks;

	function separator(index: number, total: number) {
		if (total <= 1 || index === total - 1) return '';
		if (total === 2) return ' and ';
		if (index === total - 2) return ', and ';
		return ', ';
	}
</script>

<div class="px-3 py-3 text-center text-xs text-gray-500 dark:text-gray-400" data-tour="tour-outro">
	<span>Built using </span>
	{#each techLinks as tech, index (tech.name)}
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<a
			href={tech.href}
			target="_blank"
			rel="noreferrer noopener external"
			class="underline hover:text-blue-500">{tech.name}</a
		>{separator(index, techLinks.length)}
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	{/each}
	<span>
		{@render children?.()}
	</span>
</div>
