<script lang="ts">
	import { browser } from '$app/environment';
	import { onDestroy, onMount } from 'svelte';
	import { appState } from '$lib/stores/appStore.svelte';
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

	function getElement(selectors: string[]): Element {
		for (const selector of selectors) {
			const el = document.querySelector(selector);
			if (el) return el;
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

	function buildSteps(): DriveStep[] {
		return [
			{
				element: () => getElement(['[data-tour="map"]']),
				popover: {
					title: 'Welcome',
					description:
						'Quick tour: see how the sidebar filters affect the choropleth and how selecting a geography updates the details.',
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
		const isSelectGeoStep = activeIndex === 5;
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
		class="fixed right-4 bottom-4 z-[1000] hidden rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-300 focus:outline-none md:block"
		onclick={() => start(true)}
		oncontextmenu={(e) => {
			e.preventDefault();
			resetAndStart();
		}}
	>
		Take a tour
	</button>
{/if}
