<script lang="ts">
	import { appState, type GeoPrediction } from '$lib/stores/appStore.svelte';
	import Metric from './Metric.svelte';
	import { format } from 'd3-format';

	let { geoId }: { geoId: string } = $props();

	let data = $state<GeoPrediction[]>([]);
	let isLoading = $state(true);

	const formatComma = format(',.0f');
	const formatFloat = format(',.2f');

	$effect(() => {
		if (geoId) {
			fetchData(geoId);
		}
	});

	async function fetchData(id: string) {
		isLoading = true;
		try {
			const res = await fetch(
				`/api/predictions/trends?geo_id=${id}&property_type=${appState.selectedPropertyType}`
			);
			if (res.ok) data = await res.json();
		} catch (e) {
			console.error(e);
		} finally {
			isLoading = false;
		}
	}

	function getCurrentValue(key: keyof GeoPrediction) {
		if (!appState.selectedGeo) return 0;
		return appState.selectedGeo[key] as number;
	}
</script>

{#if isLoading}
	<div class="flex justify-center py-4">
		<img alt="Loading..." src="/svg/star_solid.svg" class="h-12 w-12 animate-spin" />
	</div>
{:else if data.length > 0}
	<div class="grid grid-cols-2 gap-x-4 gap-y-4">
		<Metric title="Walkability" key="avgWalkabilityScore" {data} formatValue={formatFloat} />
		<Metric title="Days Since Sale" key="avgTimeSinceLastSale" {data} formatValue={formatComma} />
		<Metric title="Airport Noise" key="avgAirportNoise" {data} formatValue={formatFloat} />
		<Metric title="Flood Risk" key="avgFloodRisk" {data} formatValue={formatFloat} />
	</div>
{:else}
	<div class="text-xs text-gray-400 italic">No trend data available.</div>
{/if}
