<script lang="ts">
	import { geoJsonLayers, type GeoJsonLayerId } from '$lib/stores/mapStore.svelte';
	import { appState } from '$lib/stores/appStore.svelte';

	function onLayerChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		appState.selectedLayerId = target.value as GeoJsonLayerId;
	}
</script>

<select
	id="geo_layer_control"
	name="geo_layer_control"
	class="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700"
	value={appState.selectedLayerId}
	onchange={onLayerChange}
>
	{#each Object.entries(geoJsonLayers) as [id, { name }] (id)}
		<option value={id}>{name}</option>
	{/each}
</select>
