<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { propertyTypes } from '$lib/stores/appStore.svelte';
	import { geoJsonLayers, mapState, insightsConfig } from '$lib/stores/mapStore.svelte';
	import { format } from 'd3-format';

	const formatPercent = format('.0%');
	const formatCurrencyShort = format('$.3~s');
	const formatCount = format(',');
	const formatRaw = format('.2f');

	const colorScale = $derived(mapState.colorScale);
	const domain = $derived(mapState.currentDomain);
	const selectedInsightId = $derived(appState.selectedInsightId);
	const selectedInsight = $derived(insightsConfig[selectedInsightId]);
	const selectedLayerId = $derived(appState.selectedLayerId);
	const selectedYear = $derived(appState.selectedYear);
	const selectedPropertyType = $derived(appState.selectedPropertyType);

	const selectedLayerLabel = $derived(
		selectedLayerId !== 'none'
			? (geoJsonLayers[selectedLayerId as keyof typeof geoJsonLayers]?.name ?? selectedLayerId)
			: 'No boundary'
	);

	const selectedPropertyTypeLabel = $derived(
		propertyTypes[selectedPropertyType as keyof typeof propertyTypes]?.name ?? selectedPropertyType
	);

	const legendStops = $derived(
		!domain || domain.length === 0
			? []
			: domain.map((value) => {
					let label: string;
					if (selectedInsight?.format === 'percent') {
						label = formatPercent(value);
					} else if (selectedInsight?.format === 'currency') {
						label = formatCurrencyShort(value);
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
		class="pointer-events-auto absolute right-4 bottom-4 z-[20] max-w-[200px] rounded-md bg-white p-2 shadow-lg dark:bg-gray-800"
	>
		<h4 class="mb-1 truncate text-sm font-semibold text-gray-900 dark:text-white">
			{selectedInsight ? `${selectedInsight.label} (${selectedYear})` : `Insight (${selectedYear})`}
		</h4>
		<div class="mb-1 truncate text-[0.7rem] text-gray-600 dark:text-gray-300">
			{selectedLayerLabel} | {selectedPropertyTypeLabel}
		</div>
		<div class="flex flex-col gap-0.5">
			{#each legendStops as stop, i (stop.value)}
				<div class="flex items-center gap-2">
					<div
						class="h-3 w-5 rounded border border-gray-300 dark:border-gray-600"
						style="background-color: {colorScale(stop.value)}"
					></div>
					<span class="text-xs text-gray-700 dark:text-gray-300">{legendStops[i].label}</span>
				</div>
			{/each}
		</div>
	</div>
{/if}
