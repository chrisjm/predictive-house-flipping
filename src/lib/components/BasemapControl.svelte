<script lang="ts">
	import { setBasemap, basemaps, mapState, type BasemapId } from '$lib/stores/mapStore.svelte';
</script>

<select
	name="basemap_control"
	id="basemap_control"
	aria-label="Select basemap"
	class="focus:ring-opacity-50 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
	value={mapState.selectedBasemap}
	onchange={(e) => setBasemap(e.currentTarget.value as BasemapId)}
>
	{#each Object.entries(basemaps) as [id, { name }] (id)}
		<!-- TODO: Update to use LocalStorage -->
		<option value={id}>{name}</option>
	{/each}
</select>
