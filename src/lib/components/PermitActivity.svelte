<script lang="ts">
	import { appState, type GeoPrediction } from '$lib/stores/appStore.svelte';
	import Metric from './Metric.svelte';
	import { format } from 'd3-format';

	let { geoId }: { geoId: string } = $props();

	let data = $state<GeoPrediction[]>([]);
	let isLoading = $state(true);

	const formatComma = format(',.0f');
	const formatCurrency = format('$,.0f');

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
</script>

{#if isLoading}
	<div class="flex justify-center py-4">
		<img alt="Loading..." src="/svg/star_solid.svg" class="h-12 w-12 animate-spin" />
	</div>
{:else if data.length > 0}
	{#if appState.selectedPropertyType === 'condo'}
		<div class="rounded-sm border-1 border-gray-300 p-2 text-center text-sm">
			No Permit Activity Data for Condos
		</div>
	{:else}
		<div class="grid grid-cols-2 gap-x-4 gap-y-4">
			<Metric title="Avg Permit Fee" key="avgPermitFee" {data} formatValue={formatCurrency} />
			<Metric title="Renovations" key="totalRenoPermits" {data} formatValue={formatComma} />
			<Metric title="New Builds" key="totalNewBuildPermits" {data} formatValue={formatComma} />
			<Metric title="Electrical" key="totalElectricalPermits" {data} formatValue={formatComma} />
			<Metric title="Plumbing" key="totalPlumbingPermits" {data} formatValue={formatComma} />
			<Metric title="Structural" key="totalStructuralPermits" {data} formatValue={formatComma} />
			<Metric title="Demolition" key="totalDemoPermits" {data} formatValue={formatComma} />
		</div>
	{/if}
{:else}
	<div class="text-xs text-gray-400 italic">No trend data available.</div>
{/if}
