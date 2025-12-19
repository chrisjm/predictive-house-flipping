<script lang="ts">
	import { browser } from '$app/environment';
	import { onDestroy, onMount } from 'svelte';
	import { appState } from '$lib/stores/appStore.svelte';
	import {
		mapState,
		refreshLayerHighlight,
		type GeoJsonLayerId
	} from '$lib/stores/mapStore.svelte';
	import type { DriveStep } from 'driver.js';

	type DriverFactory = typeof import('driver.js').driver;
	type DriverObj = ReturnType<DriverFactory>;

	let {
		autoStart = true,
		showButton = true,
		storageKey = 'nudibranch-product-tour-v1'
	} = $props<{
		autoStart?: boolean;
		showButton?: boolean;
		storageKey?: string;
	}>();

	let driverObj: DriverObj | null = null;
	let driverFactory: DriverFactory | null = null;
	let isStarted = $state(false);
	let lastSelectedGeoId: string | null = null;
	let isRandomSelecting = $state(false);
	const TOUR_LAYER: GeoJsonLayerId = 'wards';
	const SELECT_GEO_STEP_INDEX = 6;

	function isVisibleElement(el: Element) {
		if (!(el instanceof HTMLElement)) return true;
		const style = window.getComputedStyle(el);
		if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
			return false;
		}
		const rect = el.getBoundingClientRect();
		return rect.width > 0 && rect.height > 0;
	}

	function queryVisible(selector: string) {
		const els = document.querySelectorAll(selector);
		for (const el of els) {
			if (isVisibleElement(el)) return el;
		}
		return null;
	}

	function getElement(selectors: string[]): Element {
		for (const selector of selectors) {
			const els = document.querySelectorAll(selector);
			for (const el of els) {
				if (isVisibleElement(el)) return el;
			}
		}
		return document.body;
	}

	function hasSeenTour() {
		if (!browser) return true;
		return localStorage.getItem(storageKey) === '1';
	}

	function markTourSeen() {
		if (!browser) return;
		localStorage.setItem(storageKey, '1');
	}

	function resetTourSeen() {
		if (!browser) return;
		localStorage.removeItem(storageKey);
	}

	function delay(ms: number) {
		return new Promise((resolve) => setTimeout(resolve, ms));
	}

	function ensureLayer(layerId: GeoJsonLayerId) {
		if (appState.selectedLayerId !== layerId) {
			appState.selectedLayerId = layerId;
		}
	}

	async function waitForLayerData(layerId: GeoJsonLayerId, timeout = 6000) {
		const start = Date.now();
		while (Date.now() - start < timeout) {
			if (mapState.loadedLayerId === layerId && mapState.predictionMapCache?.size) {
				return true;
			}
			await delay(150);
		}
		return false;
	}

	function pickRandomPrediction(targetYear: number) {
		const predictionMap = mapState.predictionMapCache;
		if (!predictionMap || predictionMap.size === 0) {
			return null;
		}

		const entries = Array.from(predictionMap.entries());
		if (entries.length === 0) return null;

		for (let attempts = 0; attempts < entries.length; attempts++) {
			const [geoKey, yearlyMap] = entries[Math.floor(Math.random() * entries.length)];
			if (!yearlyMap || yearlyMap.size === 0) continue;
			const candidate = yearlyMap.get(targetYear) ?? Array.from(yearlyMap.values())[0];
			if (candidate) {
				return { geoKey, prediction: candidate };
			}
		}
		return null;
	}

	async function highlightRandomGeo() {
		if (!browser || isRandomSelecting) return false;
		isRandomSelecting = true;
		try {
			ensureLayer(TOUR_LAYER);
			const ready = await waitForLayerData(TOUR_LAYER);
			if (!ready) {
				console.warn('Unable to load layer data for random selection.');
				return false;
			}

			const currentYear = appState.selectedYear ?? 0;
			const result = pickRandomPrediction(currentYear);
			if (!result) {
				console.warn('No predictions available to select.');
				return false;
			}

			const { geoKey, prediction } = result;
			const predictionYear = prediction.year ?? currentYear;

			if (predictionYear && appState.selectedYear !== predictionYear) {
				appState.selectedYear = predictionYear;
			}

			mapState.selectedLayerGeoId = geoKey;
			appState.selectedGeo = prediction;
			refreshLayerHighlight(predictionYear);
			return true;
		} finally {
			isRandomSelecting = false;
		}
	}

	function buildSteps(): DriveStep[] {
		return [
			{
				element: () => getElement(['[data-tour="map"]']),
				popover: {
					title: 'Welcome',
					description:
						'Quick tour: see how the sidebar filters affect the choropleth (color-coded map) and how selecting a geography updates the details.',
					side: 'bottom',
					align: 'center'
				}
			},
			{
				element: () => getElement(['[data-tour="sidebar"]', '[data-tour="sidebar-controls"]']),
				popover: {
					title: 'Filters',
					description:
						'Use these controls to change the current geo boundary, year, and property type. The map updates automatically.',
					side: 'left',
					align: 'start'
				}
			},
			{
				element: () =>
					getElement([
						'#geo_layer_control',
						'[data-tour="sidebar-controls"]',
						'[data-tour="mobile-controls"]'
					]),
				popover: {
					title: 'Geo boundary',
					description:
						'Switch between wards, ZIP codes, and tracts. This changes the shapes displayed on the map.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: () =>
					getElement([
						'#year_control',
						'[data-tour="sidebar-controls"]',
						'[data-tour="mobile-controls"]'
					]),
				popover: {
					title: 'Year',
					description:
						'Changing the year updates the predicted and observed metrics on the map and in the details panel.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: () =>
					getElement([
						'#property_type_control',
						'[data-tour="sidebar-controls"]',
						'[data-tour="mobile-controls"]'
					]),
				popover: {
					title: 'Property type',
					description:
						'Filter predictions by property type. The choropleth will recalculate and recolor.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="insight-control"]',
						'#insight_control',
						'[data-tour="sidebar-controls"]',
						'[data-tour="mobile-controls"]'
					]),
				popover: {
					title: 'Insight',
					description:
						'This controls what the choropleth colors represent. For this tour we’ll stick with the default settings, but you can explore Flips vs Market later.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: () => getElement(['[data-tour="map"]']),
				popover: {
					title: 'Select a geography',
					description:
						'Click any shape on the map to select it. When you do, the tour advances automatically.',
					side: 'top',
					align: 'center'
				},
				onHighlighted: () => {
					lastSelectedGeoId = appState.selectedGeo?.geoId ?? null;
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="sidebar-selected-geo"]',
						'[data-tour="mobile-details"]',
						'[data-tour="sidebar"]'
					]),
				popover: {
					title: 'Details update',
					description:
						'Once selected, you can explore predicted vs observed metrics and the detailed sections for that area.',
					side: 'left',
					align: 'start',
					doneBtnText: 'Done'
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="section-observed-vs-predicted-content"]',
						'[data-tour="section-observed-vs-predicted"]',
						'[data-tour="sidebar-selected-geo"]'
					]),
				popover: {
					title: 'Observed vs. Predicted',
					description:
						'Open this section to see the prediction graph for the selected region and how observed outcomes compare over time.',
					side: 'left',
					align: 'start'
				},
				onHighlighted: async () => {
					const toggle = (queryVisible('[data-tour="section-observed-vs-predicted-toggle"]') ??
						queryVisible(
							'[data-tour="section-observed-vs-predicted"] button[role="switch"]'
						)) as HTMLButtonElement | null;
					if (toggle && toggle.getAttribute('aria-checked') !== 'true') {
						toggle.click();
						await delay(300);
						driverObj?.refresh();
					}
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="section-market-overview-content"]',
						'[data-tour="section-market-overview"]',
						'[data-tour="sidebar-selected-geo"]'
					]),
				popover: {
					title: 'Market overview',
					description:
						'Explore context about the local market for the selected region—helpful for understanding why predicted flip rates may change.',
					side: 'left',
					align: 'start'
				},
				onHighlighted: async () => {
					const toggle = (queryVisible('[data-tour="section-market-overview-toggle"]') ??
						queryVisible(
							'[data-tour="section-market-overview"] button[role="switch"]'
						)) as HTMLButtonElement | null;
					if (toggle && toggle.getAttribute('aria-checked') !== 'true') {
						toggle.click();
						await delay(300);
						driverObj?.refresh();
					}
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="section-property-details-content"]',
						'[data-tour="section-property-details"]',
						'[data-tour="sidebar-selected-geo"]'
					]),
				popover: {
					title: 'Property details',
					description:
						'Dig into property-level signals for this region. These details help interpret what may be driving flips.',
					side: 'left',
					align: 'start'
				},
				onHighlighted: async () => {
					const toggle = (queryVisible('[data-tour="section-property-details-toggle"]') ??
						queryVisible(
							'[data-tour="section-property-details"] button[role="switch"]'
						)) as HTMLButtonElement | null;
					if (toggle && toggle.getAttribute('aria-checked') !== 'true') {
						toggle.click();
						await delay(300);
						driverObj?.refresh();
					}
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="section-location-risk-content"]',
						'[data-tour="section-location-risk"]',
						'[data-tour="sidebar-selected-geo"]'
					]),
				popover: {
					title: 'Location & risk',
					description:
						'See neighborhood context and risk-related signals. This is great for triaging which areas are worth deeper investigation.',
					side: 'left',
					align: 'start'
				},
				onHighlighted: async () => {
					const toggle = (queryVisible('[data-tour="section-location-risk-toggle"]') ??
						queryVisible(
							'[data-tour="section-location-risk"] button[role="switch"]'
						)) as HTMLButtonElement | null;
					if (toggle && toggle.getAttribute('aria-checked') !== 'true') {
						toggle.click();
						await delay(300);
						driverObj?.refresh();
					}
				}
			},
			{
				element: () =>
					getElement([
						'[data-tour="section-permit-activity-content"]',
						'[data-tour="section-permit-activity"]',
						'[data-tour="sidebar-selected-geo"]'
					]),
				popover: {
					title: 'Permit activity',
					description:
						'Permits can be an early signal of renovation activity. Use this section to see local permitting patterns.',
					side: 'left',
					align: 'start'
				},
				onHighlighted: async () => {
					const toggle = (queryVisible('[data-tour="section-permit-activity-toggle"]') ??
						queryVisible(
							'[data-tour="section-permit-activity"] button[role="switch"]'
						)) as HTMLButtonElement | null;
					if (toggle && toggle.getAttribute('aria-checked') !== 'true') {
						toggle.click();
						await delay(300);
						driverObj?.refresh();
					}
				}
			},
			{
				element: () => getElement(['[data-tour="tour-outro"]', '[data-tour="sidebar"]']),
				popover: {
					title: 'Thanks for taking the tour',
					description:
						'You made it to the end—thank you! Feel free to explore different boundaries, years, and property types. We’d love your feedback on what’s most useful (and what to improve).',
					side: 'top',
					align: 'center',
					doneBtnText: 'Explore'
				}
			}
		];
	}

	async function ensureDriver() {
		if (!browser || driverObj) return;
		if (!driverFactory) {
			const mod = await import('driver.js');
			await import('driver.js/dist/driver.css');
			driverFactory = mod.driver;
		}
		if (!driverFactory || driverObj) return;

		driverObj = driverFactory({
			showProgress: true,
			smoothScroll: true,
			allowClose: true,
			stagePadding: 8,
			stageRadius: 6,
			overlayOpacity: 0.55,
			steps: buildSteps(),
			onNextClick: async (_element, _step, { driver }) => {
				const activeIndex = driver.getActiveIndex();
				if (activeIndex === SELECT_GEO_STEP_INDEX) {
					if (!appState.selectedGeo) {
						const success = await highlightRandomGeo();
						if (!success) {
							console.warn('Unable to auto-select a geography for the tour.');
							return;
						}
					}
				}
				driver.moveNext();
			},
			onDestroyed: () => {
				isStarted = false;
				markTourSeen();
				driverObj = null;
			}
		});
	}

	async function start(force = false) {
		if (!browser) return;
		if (!force && hasSeenTour()) return;

		await ensureDriver();
		if (!driverObj) return;

		driverObj.setSteps(buildSteps());
		driverObj.drive();
		isStarted = true;
	}

	async function resetAndStart() {
		resetTourSeen();
		await start(true);
	}

	$effect(() => {
		if (!browser) return;
		if (!isStarted || !driverObj || !driverObj.isActive()) return;

		const activeIndex = driverObj.getActiveIndex();
		const isSelectGeoStep = activeIndex === SELECT_GEO_STEP_INDEX;
		if (!isSelectGeoStep) return;

		const selectedGeoId = appState.selectedGeo?.geoId ?? null;
		if (!selectedGeoId) return;
		if (selectedGeoId === lastSelectedGeoId) return;

		lastSelectedGeoId = selectedGeoId;
		setTimeout(() => driverObj?.moveNext(), 0);
	});

	onMount(() => {
		if (autoStart) {
			void start(false);
		}
	});

	onDestroy(() => {
		driverObj?.destroy();
		driverObj = null;
	});
</script>

{#if showButton}
	<button
		type="button"
		class="fixed right-4 bottom-10 z-[100] hidden rounded-full bg-blue-600 px-3 py-1.5 text-xs leading-none font-semibold text-white shadow-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-300 focus:outline-none md:block"
		onclick={() => start(true)}
		oncontextmenu={(e) => {
			e.preventDefault();
			resetAndStart();
		}}
	>
		Take a tour
	</button>
{/if}
