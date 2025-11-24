<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { format } from 'd3-format';

	export let mouseX: number;
	export let mouseY: number;

	const formatComma = format(',');
</script>

{#if appState.tooltipGeo}
	<div
		class="pointer-events-none fixed z-[1000] transform rounded-md bg-white p-3 text-sm shadow-lg transition-opacity dark:bg-gray-800 dark:text-gray-200"
		style="left: {mouseX + 15}px; top: {mouseY + 15}px;"
	>
		<h4 class="mb-1 font-bold text-gray-900 dark:text-white">{appState.tooltipGeo.geoName}</h4>
		{#if appState.tooltipGeo.predictedFlips !== undefined}
			<div class="text-gray-700 dark:text-gray-300">
				Predicted Flips:
				<span class="font-medium text-gray-900 dark:text-white"
					>{formatComma(appState.tooltipGeo.predictedFlips)}</span
				>
			</div>
			{#if appState.tooltipGeo.medianSalePrice}
				<div class="mt-1 text-xs text-gray-500">
					Median Sale: ${formatComma(appState.tooltipGeo.medianSalePrice)}
				</div>
			{/if}
		{:else}
			<div class="text-xs text-gray-500 italic dark:text-gray-400">
				No prediction data available
			</div>
		{/if}
	</div>
{/if}
