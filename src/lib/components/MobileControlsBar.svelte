<script lang="ts">
	import { appState, propertyTypes, type InsightId } from '$lib/stores/appStore.svelte';
	import { insightsConfig } from '$lib/stores/mapStore.svelte';
	import GeoLayerControl from './GeoLayerControl.svelte';
	import YearControl from './YearControl.svelte';
	import PropertyTypeControl from './PropertyTypeControl.svelte';
	import InsightControl from './InsightControl.svelte';
	import { ChevronDown, ChevronUp, SlidersHorizontal } from 'lucide-svelte';

	let isOpen = $state(false);

	const layerLabels: Record<string, string> = {
		wards: 'Ward',
		zip: 'ZIP',
		township: 'Township',
		tract: 'Tract'
	};

	$effect(() => {
		if (!appState.selectedGeo) {
			isOpen = false;
		}
	});

	function toggleOpen() {
		isOpen = !isOpen;
	}

	const getPropertyTypeLabel = (key: string) => {
		return propertyTypes[key as keyof typeof propertyTypes]?.name ?? 'Property Type';
	};

	const getInsightLabel = (id: InsightId) => {
		return insightsConfig[id]?.label ?? 'Insight';
	};
</script>

<div class="pointer-events-none flex flex-col gap-2 p-3" data-tour="mobile-controls">
	<div
		class="pointer-events-auto flex items-center justify-between rounded-full bg-white/90 px-3 py-2 text-xs shadow-sm backdrop-blur dark:bg-gray-800/90"
	>
		<button
			type="button"
			class="flex items-center gap-1 font-medium text-gray-800 dark:text-gray-100"
			onclick={toggleOpen}
		>
			<SlidersHorizontal class="h-4 w-4" />
			<span>Filters</span>
			{#if isOpen}
				<ChevronUp class="ml-1 h-3 w-3" />
			{:else}
				<ChevronDown class="ml-1 h-3 w-3" />
			{/if}
		</button>

		<div class="flex items-center gap-2 text-[0.7rem] text-gray-600 dark:text-gray-300">
			<span>{layerLabels[appState.selectedLayerId] ?? appState.selectedLayerId}</span>
			<span>• {appState.selectedYear}</span>
			<span>• {getPropertyTypeLabel(appState.selectedPropertyType)}</span>
			<span>• {getInsightLabel(appState.selectedInsightId as InsightId)}</span>
		</div>
	</div>

	{#if isOpen}
		<div
			class="pointer-events-auto rounded-2xl bg-white/95 p-3 text-xs shadow-md backdrop-blur dark:bg-gray-800/95"
		>
			<div class="grid grid-cols-2 gap-3">
				<div class="col-span-2">
					<label
						for="geo_layer_control"
						class="mb-1 block text-[0.65rem] text-gray-600 dark:text-gray-400"
					>
						Geo Boundary
					</label>
					<GeoLayerControl />
				</div>

				<div>
					<label
						for="year_control"
						class="mb-1 block text-[0.65rem] text-gray-600 dark:text-gray-400">Year</label
					>
					<YearControl />
				</div>

				<div>
					<label
						for="property_type_control"
						class="mb-1 block text-[0.65rem] text-gray-600 dark:text-gray-400"
					>
						Property Type
					</label>
					<PropertyTypeControl />
				</div>

				<div class="col-span-2">
					<label
						for="insight_control"
						class="mb-1 block text-[0.65rem] text-gray-600 dark:text-gray-400"
					>
						Insight
					</label>
					<InsightControl />
				</div>
			</div>
		</div>
	{/if}
</div>
