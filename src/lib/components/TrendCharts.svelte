<script lang="ts">
	import { appState, type GeoPrediction } from '$lib/stores/appStore.svelte';
	import LineChart from './LineChart.svelte';
	import StackedBarChart from './StackedBarChart.svelte';
	import TrendBarChart from './TrendBarChart.svelte';

	interface TrendChartsProps {
		geoId: string;
	}

	let { geoId }: TrendChartsProps = $props();

	let trendData = $state<GeoPrediction[]>([]);
	let isLoading = $state<boolean>(true);
	let error = $state<string | null>(null);

	$effect(() => {
		if (geoId) {
			fetchTrendData(geoId);
		}
	});

	async function fetchTrendData(geoId: string) {
		isLoading = true;
		error = null;

		try {
			const response = await fetch(
				`/api/predictions/trends?geo_id=${geoId}&property_type=${appState.selectedPropertyType}`
			);
			if (!response.ok) {
				throw new Error('Failed to fetch trend data.');
			}
			trendData = await response.json();
		} catch (e) {
			error = e instanceof Error ? e.message : 'Unknown error';
			trendData = [];
		} finally {
			isLoading = false;
		}
	}
</script>

{#if isLoading}
	<div class="flex items-center justify-center py-8">
		<img alt="Loading..." src="/svg/star_solid.svg" class="h-12 w-12 animate-spin p-4" />
	</div>
{:else if error}
	<div class="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-300">
		Error loading trend data: {error}
	</div>
{:else if trendData.length > 0}
	<div class="mb-10 space-y-6">
		<LineChart
			data={trendData}
			title="Observed vs Predicted Flips"
			primaryKey="predictedFlips"
			primaryLabel="Predicted"
			secondaryKey="observedFlips"
			secondaryLabel="Observed"
		/>
		<!-- <StackedBarChart
			data={trendData}
			title="Observed vs Predicted Flips"
			primaryKey="observedFlips"
			primaryLabel="Observed"
			secondaryKey="predictedFlips"
			secondaryLabel="Predicted"
		/> -->

		<!-- <TrendBarChart
			data={trendData}
			title="Predicted Flips"
			shortLabel="Predicted Flips"
			valueKey="predictedFlips"
		/>
		<TrendBarChart
			data={trendData}
			title="Observed Flips"
			shortLabel="Observed Flips"
			valueKey="observedFlips"
		/> -->
	</div>
{:else}
	<div class="text-sm text-gray-500 italic dark:text-gray-400">
		No trend data available for this area.
	</div>
{/if}
