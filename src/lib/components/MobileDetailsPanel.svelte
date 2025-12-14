<script lang="ts">
	import { format } from 'd3-format';
	import { appState } from '$lib/stores/appStore.svelte';
	import CollapsibleSection from './CollapsibleSection.svelte';
	import TrendCharts from './TrendCharts.svelte';
	import MarketOverview from './MarketOverview.svelte';
	import PropertyDetails from './PropertyDetails.svelte';
	import LocationRisk from './LocationRisk.svelte';
	import PermitActivity from './PermitActivity.svelte';
	import ModelEvalPopover from './ModelEvalPopover.svelte';
	import { ChevronDown, ChevronUp } from 'lucide-svelte';

	const formatPercent = format('.1%');

	const levelLabels: Record<string, string> = {
		ward: 'Ward',
		zip: 'ZIP Code',
		township: 'Township',
		tract: 'Census Tract'
	};

	let isOpen = $state(false);

	$effect(() => {
		if (appState.selectedGeo) {
			isOpen = true;
		}
	});

	function toggleOpen() {
		if (!appState.selectedGeo) return;
		isOpen = !isOpen;
	}
</script>

<div class="pointer-events-auto px-2" data-tour="mobile-details">
	<div
		class="mx-auto w-full max-w-md overflow-hidden rounded-t-2xl bg-blue-50/95 text-xs shadow-lg backdrop-blur dark:bg-gray-900/95"
	>
		<button
			type="button"
			class="flex w-full flex-col items-stretch border-b border-blue-100/70 px-3 pt-2 pb-2 dark:border-gray-700"
			onclick={toggleOpen}
		>
			<div class="mx-auto mb-2 h-1.5 w-10 rounded-full bg-gray-300/90 dark:bg-gray-600"></div>
			<div class="flex items-center justify-between gap-2">
				<div class="flex min-w-0 flex-col text-left">
					<span
						class="truncate text-[0.7rem] font-medium tracking-wide text-gray-500 uppercase dark:text-gray-400"
					>
						{#if appState.selectedGeo}
							{levelLabels[appState.selectedGeo.geographicLevel] ?? 'ID'}:
						{:else}
							No area selected
						{/if}
					</span>
					<span class="truncate text-sm font-semibold text-gray-900 dark:text-gray-50">
						{appState.selectedGeo ? appState.selectedGeo.geoName : 'Tap an area on the map'}
					</span>
				</div>

				<div class="flex flex-col items-end gap-1">
					{#if appState.selectedGeo}
						<span class="text-[0.65rem] text-gray-500 dark:text-gray-400">Pred. flip rate</span>
						<span class="text-base font-bold text-red-500 dark:text-red-200">
							{formatPercent(appState.selectedGeo.predictedFlipRate ?? 0)}
						</span>
					{/if}
					{#if isOpen}
						<ChevronDown class="h-4 w-4 text-gray-500" />
					{:else}
						<ChevronUp class="h-4 w-4 text-gray-500" />
					{/if}
				</div>
			</div>
		</button>

		{#if appState.selectedGeo && isOpen}
			<div class="max-h-[60vh] space-y-3 overflow-y-auto px-3 pb-3">
				<div class="rounded-lg bg-white p-3 shadow-sm dark:bg-gray-800">
					<div class="mb-2 flex items-center justify-between">
						<h4
							class="text-[0.7rem] font-bold tracking-wide text-gray-500 uppercase dark:text-gray-400"
						>
							Predictions ({appState.selectedYear})
						</h4>
						<div data-tour="model-accuracy">
							<ModelEvalPopover
								metrics={appState.modelMetrics?.[appState.selectedYear]}
								year={appState.selectedYear}
							/>
						</div>
					</div>
					<div class="grid grid-cols-2 gap-3">
						<div class="col-span-2 rounded bg-red-100 p-2 dark:bg-red-900/30">
							<div class="text-[0.7rem] text-gray-600 dark:text-gray-400">Predicted Flip Rate</div>
							<div class="text-xl font-bold text-red-500 dark:text-red-200">
								{formatPercent(appState.selectedGeo.predictedFlipRate ?? 0)}
							</div>
						</div>
						<div>
							<div class="text-[0.7rem] text-gray-500">Predicted Count</div>
							<div class="text-sm font-semibold">
								{appState.selectedGeo.predictedFlips}
							</div>
						</div>
					</div>
				</div>

				<div class="rounded-lg bg-white p-3 shadow-sm dark:bg-gray-800">
					<h4
						class="mb-2 text-[0.7rem] font-bold tracking-wide text-gray-500 uppercase dark:text-gray-400"
					>
						Observed ({appState.selectedYear})
					</h4>
					<div class="grid grid-cols-2 gap-3">
						<div class="col-span-2 rounded bg-blue-100 p-2 dark:bg-blue-900/30">
							<div class="text-[0.7rem] text-gray-600 dark:text-gray-400">Observed Flip Rate</div>
							<div class="text-xl font-bold text-blue-500 dark:text-blue-200">
								{formatPercent(appState.selectedGeo.observedFlipRate ?? 0)}
							</div>
						</div>
						<div>
							<div class="text-[0.7rem] text-gray-500">Observed Count</div>
							<div class="text-sm font-semibold">
								{appState.selectedGeo.observedFlips ?? '-'}
							</div>
						</div>
					</div>
				</div>

				<CollapsibleSection
					title="Observed vs. Predicted"
					startOpen={false}
					showYear={false}
					dataTour="section-observed-vs-predicted"
				>
					<TrendCharts geoId={appState.selectedGeo.geoId} />
				</CollapsibleSection>

				<CollapsibleSection
					title="Market Overview"
					startOpen={false}
					dataTour="section-market-overview"
				>
					<MarketOverview geoId={appState.selectedGeo.geoId} />
				</CollapsibleSection>

				<CollapsibleSection
					title="Property Details"
					startOpen={false}
					dataTour="section-property-details"
				>
					<PropertyDetails geoId={appState.selectedGeo.geoId} />
				</CollapsibleSection>

				<CollapsibleSection
					title="Location & Risk"
					startOpen={false}
					dataTour="section-location-risk"
				>
					<LocationRisk geoId={appState.selectedGeo.geoId} />
				</CollapsibleSection>

				<CollapsibleSection
					title="Permit Activity"
					startOpen={false}
					dataTour="section-permit-activity"
				>
					<PermitActivity geoId={appState.selectedGeo.geoId} />
				</CollapsibleSection>
			</div>
		{:else if !appState.selectedGeo}
			<div class="px-3 pb-3 text-center text-[0.7rem] text-gray-500 italic dark:text-gray-400">
				Tap a shape on the map to see predictions and details.
			</div>
		{/if}
	</div>
</div>
