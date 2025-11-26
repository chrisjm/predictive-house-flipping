<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { mapState, insightsConfig } from '$lib/stores/mapStore.svelte';
	import { format } from 'd3-format';

	const formatPercent = format('.0%');
	const formatCurrency = format(',.0f');
	const formatCount = format(',');
	const formatRaw = format('.2f');

	const colorScale = $derived(mapState.colorScale);
	const domain = $derived(mapState.currentDomain);
	const selectedInsightId = $derived(appState.selectedInsightId);
	const selectedInsight = $derived(insightsConfig[selectedInsightId]);

	const legendStops = $derived(
		!domain || domain.length === 0
			? []
			: domain.map((value) => {
					let label: string;
					if (selectedInsight?.format === 'percent') {
						label = formatPercent(value);
					} else if (selectedInsight?.format === 'currency') {
						label = `$${formatCurrency(value)}`;
					} else if (selectedInsight?.format === 'count') {
						label = formatCount(value);
					} else {
						label = formatRaw(value);
					}
					return { value, label };
				})
	);
</script>

{#if appState.selectedLayerId !== 'none' && appState.selectedYear && colorScale && legendStops.length}
	<div
		class="pointer-events-auto absolute right-6 bottom-6 z-[20] rounded-md bg-white p-3 shadow-lg dark:bg-gray-800"
	>
		<h4 class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
			{selectedInsight ? selectedInsight.label : 'Insight'}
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
