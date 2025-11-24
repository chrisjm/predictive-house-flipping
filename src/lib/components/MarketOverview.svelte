<script lang="ts">
	import { appState, type GeoPrediction } from '$lib/stores/appStore.svelte';
	import Metric from './Metric.svelte';
	import { format } from 'd3-format';

	let { geoId }: { geoId: string } = $props();

	let data = $state<GeoPrediction[]>([]);
	let isLoading = $state(true);

	const formatComma = format(',.0f');
	const formatCurrency = format('$,.0f');
	const formatPercent = format('.1%');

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
		{#if getCurrentValue('totalProperties')}
			<div class="flex flex-col">
				<span class="text-xs text-gray-500 dark:text-gray-400">Total Properties</span>
				<span class="text-lg leading-none font-bold">
					{formatComma(getCurrentValue('totalProperties'))}
				</span>
			</div>
		{/if}

		<Metric title="Total Sales" key="totalSales" {data} formatValue={formatComma} />
		<Metric title="Median Sale Price" key="medianSalePrice" {data} formatValue={formatCurrency}>
			{#snippet description()}
				<div class="flex flex-col gap-0.5">
					<strong>Median vs. Mean?</strong>
					<span>
						We use the median instead of the average/mean to prevent highly-priced properties from
						skewing the data.
					</span>
				</div>{/snippet}
		</Metric>
		<Metric
			title="HPI Return (1Q)"
			key="medianHpi1qReturn"
			{data}
			formatValue={formatPercent}
			useTrendColors={true}
			>{#snippet description()}
				<div class="flex flex-col gap-0.5">
					<strong>Home Price Index Return.</strong>
					<span>
						This estimates how much home values in this area increased (or decreased) over the first
						quarter of the selected year.
					</span>
				</div>{/snippet}
		</Metric>
	</div>
{:else}
	<div class="text-xs text-gray-400 italic">No trend data available.</div>
{/if}
