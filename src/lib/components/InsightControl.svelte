<script lang="ts">
	import { appState, type InsightId } from '$lib/stores/appStore.svelte';
	import { insightsConfig } from '$lib/stores/mapStore.svelte';

	const availableInsights = $derived(
		Object.entries(insightsConfig).filter(([, config]) =>
			config.availableFor.includes(appState.selectedPropertyType as 'house' | 'condo')
		)
	);

	function onInsightChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		appState.selectedInsightId = target.value as InsightId;
	}
</script>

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
