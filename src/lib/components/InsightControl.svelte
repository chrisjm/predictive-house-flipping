<script lang="ts">
	import { appState, type InsightId } from '$lib/stores/appStore.svelte';
	import { insightsConfig } from '$lib/stores/mapStore.svelte';

	type ChoroplethCategory = 'flips' | 'market';

	const categoryByInsightId: Record<InsightId, ChoroplethCategory> = {
		predicted_flip_rate: 'flips',
		predicted_flip_volume: 'flips',
		observed_flip_rate: 'flips',
		observed_flip_volume: 'flips',
		total_sales: 'market',
		median_sale_price: 'market'
	};

	const defaultInsightByCategory: Record<ChoroplethCategory, InsightId> = {
		flips: 'predicted_flip_rate',
		market: 'total_sales'
	};

	const selectedCategory = $derived(categoryByInsightId[appState.selectedInsightId]);

	const availableInsights = $derived(
		Object.entries(insightsConfig).filter(([id, config]) => {
			if (categoryByInsightId[id as InsightId] !== selectedCategory) return false;
			return config.availableFor.includes(appState.selectedPropertyType as 'house' | 'condo');
		})
	);

	function onCategoryChange(category: ChoroplethCategory) {
		if (category === selectedCategory) return;
		appState.selectedInsightId = defaultInsightByCategory[category];
	}

	function onInsightChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		appState.selectedInsightId = target.value as InsightId;
	}
</script>

<div class="flex w-full flex-col gap-2" data-tour="insight-control">
	<div
		class="grid grid-cols-2 overflow-hidden rounded-md border border-gray-300 dark:border-gray-600"
	>
		<button
			type="button"
			class="px-2 py-1 text-sm font-medium transition-colors {selectedCategory === 'flips'
				? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
				: 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}"
			onclick={() => onCategoryChange('flips')}
		>
			Flips
		</button>
		<button
			type="button"
			class="px-2 py-1 text-sm font-medium transition-colors {selectedCategory === 'market'
				? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
				: 'bg-white text-gray-700 hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'}"
			onclick={() => onCategoryChange('market')}
		>
			Market
		</button>
	</div>

	<select
		id="insight_control"
		name="insight_control"
		class="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700"
		value={appState.selectedInsightId}
		onchange={onInsightChange}
	>
		{#each availableInsights as [id, config] (id)}
			<option value={id}>{config.label}</option>
		{/each}
	</select>
</div>
