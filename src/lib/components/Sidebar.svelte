<script lang="ts">
	import { format } from 'd3-format';
	import { appState } from '$lib/stores/appStore.svelte';
	import YearControl from './YearControl.svelte';
	import GeoLayerControl from './GeoLayerControl.svelte';
	import PropertyTypeControl from './PropertyTypeControl.svelte';
	import TrendCharts from './TrendCharts.svelte';
	import ThemeToggle from './ThemeToggle.svelte';
	import CollapsibleSection from './CollapsibleSection.svelte';
	import MarketOverview from './MarketOverview.svelte';
	import PropertyDetails from './PropertyDetails.svelte';
	import LocationRisk from './LocationRisk.svelte';
	import PermitActivity from './PermitActivity.svelte';
	import ModelEvalPopover from './ModelEvalPopover.svelte';
	import { Heart } from 'lucide-svelte';

	const formatPercent = format('.1%');

	const levelLabels: Record<string, string> = {
		ward: 'Ward',
		zip: 'ZIP Code',
		township: 'Township',
		tract: 'Census Tract'
	};
</script>

<div
	class="flex h-full min-h-0 flex-col bg-blue-50 dark:bg-gray-800 dark:text-gray-200"
	data-tour="sidebar"
>
	<div class="flex-1 overflow-y-auto p-3">
		<div class="mb-2 flex items-center justify-between">
			<h2 class="text-lg font-semibold">Chicago House Flipping Analysis (2006-2022)</h2>
			<ThemeToggle />
		</div>

		<hr class="my-2" />

		<div class="mb-2 grid grid-cols-2 gap-3" data-tour="sidebar-controls">
			<div>
				<label for="geo_layer_control" class="mb-1 block text-xs text-gray-600 dark:text-gray-400">
					Geo Boundary
				</label>
				<GeoLayerControl />
			</div>

			<div>
				<label for="year_control" class="mb-1 block text-xs text-gray-600 dark:text-gray-400">
					Year
				</label>
				<YearControl />
			</div>

			<div class="col-span-2">
				<label
					for="property_type_control"
					class="mb-1 block text-xs text-gray-600 dark:text-gray-400"
				>
					Property Type
				</label>
				<PropertyTypeControl />
			</div>
		</div>

		<hr class="my-2 border-gray-300" />

		{#if appState.selectedGeo}
			<div class="mb-3 space-y-4" data-tour="sidebar-selected-geo">
				<div>
					<h3 class="text-lg font-bold text-gray-800 dark:text-gray-200">
						{levelLabels[appState.selectedGeo.geographicLevel] ?? 'ID'}:
						{appState.selectedGeo.geoName}
					</h3>
				</div>

				<div class="rounded bg-white p-3 shadow-sm dark:bg-gray-700">
					<div class="flex gap-3">
						<div class="flex-1 rounded">
							<div class="mb-2 flex items-center justify-between">
								<h4
									class="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-gray-400"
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
									<div class="text-xs text-gray-600 dark:text-gray-400">Predicted Flip Rate</div>
									<div class="text-xl font-bold text-red-500 dark:text-red-200">
										{formatPercent(appState.selectedGeo.predictedFlipRate ?? 0)}
									</div>
								</div>
								<div>
									<div class="text-xs text-gray-500">Predicted Count</div>
									<div class="font-semibold">{appState.selectedGeo.predictedFlips}</div>
								</div>
							</div>
						</div>
						<div class="flex-1 rounded">
							<h4
								class="mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-gray-400"
							>
								Observed ({appState.selectedYear})
							</h4>
							<div class="grid grid-cols-2 gap-3">
								<div class="col-span-2 rounded bg-blue-100 p-2 dark:bg-blue-900/30">
									<div class="text-xs text-gray-600 dark:text-gray-400">Observed Flip Rate</div>
									<div class="text-xl font-bold text-blue-500 dark:text-blue-200">
										{formatPercent(appState.selectedGeo.observedFlipRate ?? 0)}
									</div>
								</div>
								<div>
									<div class="text-xs text-gray-500">Observed Count</div>
									<div class="font-semibold">{appState.selectedGeo.observedFlips ?? '-'}</div>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div data-tour="section-observed-vs-predicted">
					<CollapsibleSection
						title="Observed vs. Predicted"
						startOpen={false}
						showYear={false}
						dataTour="section-observed-vs-predicted"
					>
						<TrendCharts geoId={appState.selectedGeo.geoId} />
					</CollapsibleSection>
				</div>

				<div data-tour="section-market-overview">
					<CollapsibleSection
						title="Market Overview"
						startOpen={false}
						dataTour="section-market-overview"
					>
						<MarketOverview geoId={appState.selectedGeo.geoId} />
					</CollapsibleSection>
				</div>

				<div data-tour="section-property-details">
					<CollapsibleSection
						title="Property Details"
						startOpen={false}
						dataTour="section-property-details"
					>
						<PropertyDetails geoId={appState.selectedGeo.geoId} />
					</CollapsibleSection>
				</div>

				<div data-tour="section-location-risk">
					<CollapsibleSection
						title="Location & Risk"
						startOpen={false}
						dataTour="section-location-risk"
					>
						<LocationRisk geoId={appState.selectedGeo.geoId} />
					</CollapsibleSection>
				</div>

				<div data-tour="section-permit-activity">
					<CollapsibleSection
						title="Permit Activity"
						startOpen={false}
						dataTour="section-permit-activity"
					>
						<PermitActivity geoId={appState.selectedGeo.geoId} />
					</CollapsibleSection>
				</div>
			</div>
		{:else}
			<div class="py-4 text-center text-xs text-gray-500 italic dark:text-gray-400">
				Click a shape on the map to see details
			</div>
		{/if}
	</div>
	<div
		class="border-t border-gray-200 px-3 py-2 text-center text-xs text-gray-500 dark:border-gray-700 dark:text-gray-400"
		data-tour="tour-outro"
	>
		<span
			>Built with <Heart
				class="mb-1 inline-block fill-red-500 stroke-gray-500"
				size={16}
				stroke="none"
			/> using
		</span>
		<a href="http://svelte.dev" target="_blank" class="underline hover:text-blue-500">SvelteKit</a>,
		<a href="https://layerchart.com/" target="_blank" class="underline hover:text-blue-500"
			>LayerChart</a
		>,
		<a href="https://svelte-ux.techniq.dev/" target="_blank" class="underline hover:text-blue-500"
			>Svelte-UX</a
		>, and
		<a href="https://d3js.org" target="_blank" class="underline hover:text-blue-500">D3.js</a>
	</div>
</div>
