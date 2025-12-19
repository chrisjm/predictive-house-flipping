<script lang="ts">
	import type { Control } from 'leaflet';
	import { onMount, onDestroy, mount, unmount, untrack } from 'svelte';

	import { appState } from '$lib/stores/appStore.svelte';
	import {
		initializeMap,
		destroyMap,
		mapState,
		setGeoJsonLayer,
		clearGeoJsonLayer
	} from '$lib/stores/mapStore.svelte';

	import BasemapControl from './BasemapControl.svelte';
	import Legend from './Legend.svelte';

	let mapElement: HTMLDivElement;
	let leafletControl: Control | null = null;
	let unmountControl: ReturnType<typeof mount> | null = null;

	// onMount runs only on the client (browser), *after* the <div> element has been rendered.
	// This guarantees 'mapElement' exists before we pass it to Leaflet and add controls.
	onMount(() => {
		if (mapElement) {
			initializeMap(mapElement);
		}
	});

	// React to changes in Leaflet map
	$effect(() => {
		const map = mapState.mapStore;
		const L = mapState.leafletStore;

		if (map && L && !leafletControl) {
			const CustomControl = L.Control.extend({
				onAdd: function () {
					// CSS via https://leafletjs.com/examples/quick-start/
					const el = L.DomUtil.create('div', 'leaflet-bar leaflet-control p-1');
					L.DomEvent.disableClickPropagation(el);
					return el;
				},
				onRemove: function () {
					if (unmountControl) {
						unmount(unmountControl);
						unmountControl = null;
					}
				}
			});

			leafletControl = new CustomControl({ position: 'topright' });
			leafletControl.addTo(map);

			unmountControl = mount(BasemapControl, {
				target: leafletControl.getContainer() as HTMLElement
			});
		} else if (!map && leafletControl) {
			leafletControl.remove();
			leafletControl = null;
		}
	});

	// React to map data
	// NOTE: This is different than Leaflet since it needs to wait on the map first
	$effect(() => {
		const mapReady = mapState.mapStore;
		const layerId = appState.selectedLayerId;
		const year = appState.selectedYear;
		const propertyType = appState.selectedPropertyType;
		void appState.selectedInsightId;

		// NOTE: Not calling `untrack()` here causes an infinite loop
		// since we are calling from reactive states
		if (mapReady && year && propertyType && layerId !== 'none') {
			untrack(() => {
				setGeoJsonLayer(layerId, propertyType, year);
			});
		} else if (mapReady && !year) {
			untrack(() => {
				clearGeoJsonLayer();
			});
		}
	});

	// onDestroy runs just before the component is removed from the page.
	// We call destroyMap() to properly clean up the Leaflet instance and prevent memory leaks.
	onDestroy(() => {
		if (leafletControl && mapState.mapStore) {
			leafletControl.remove();
		}
		destroyMap();
	});
</script>

{#if mapState.isLoading}
	<div
		class="bg-opacity-50 pointer-events-none absolute top-0 left-0 z-[10] flex h-full w-full items-center justify-center bg-gray-900"
		aria-label="Loading map data"
	>
		<div class="animate-spin">
			<img src="/svg/star_rotate.svg" alt="Loading..." class="h-[200px] w-[200px] scale-x-[-1]" />
		</div>
	</div>
{/if}

<Legend />

<div
	class="z-[10] h-full w-full bg-gray-100 md:h-screen dark:bg-gray-900"
	data-tour="map"
	bind:this={mapElement}
></div>
