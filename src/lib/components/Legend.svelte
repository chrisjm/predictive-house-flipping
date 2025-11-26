<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { mapState } from '$lib/stores/mapStore.svelte';
	import { format } from 'd3-format';

	const formatPercent = format('.0%');
	const maxProbability = $derived(mapState.currentMaxRate);

	const colorScale = $derived(mapState.colorScale);

	const legendStops = $derived([
		{ value: 0, label: '0%' },
		{ value: maxProbability * 0.25, label: formatPercent(maxProbability * 0.25) },
		{ value: maxProbability * 0.5, label: formatPercent(maxProbability * 0.5) },
		{ value: maxProbability * 0.75, label: formatPercent(maxProbability * 0.75) },
		{ value: maxProbability, label: formatPercent(maxProbability) }
	]);
</script>

{#if appState.selectedLayerId !== 'none' && appState.selectedYear && colorScale}
	<div
		class="pointer-events-auto absolute right-6 bottom-6 z-[1000] rounded-md bg-white p-3 shadow-lg dark:bg-gray-800"
	>
		<h4 class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
			Flip Probability<br />within 2 years
		</h4>
		<div class="flex flex-col gap-1">
			{#each legendStops as stop, i (stop.value)}
				<div class="flex items-center gap-2">
					<div
						class="h-4 w-6 rounded border border-gray-300 dark:border-gray-600"
						style="background-color: {colorScale(stop.value)}"
					></div>
					<span class="text-xs text-gray-700 dark:text-gray-300">{legendStops[i].label}</span>
				</div>
			{/each}
		</div>
	</div>
{/if}
