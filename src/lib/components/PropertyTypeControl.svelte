<script lang="ts">
	import { appState, propertyTypes } from '$lib/stores/appStore.svelte';

	function onPropertyTypeChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		appState.selectedPropertyType = target.value as string;
	}
</script>

<select
	id="property_type_control"
	name="property_type_control"
	aria-label="Property type"
	class="block w-full rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700"
	value={appState.selectedPropertyType}
	onchange={onPropertyTypeChange}
>
	{#each Object.entries(propertyTypes) as [id, { name }] (id)}
		<option value={id}>{name}</option>
	{/each}
</select>
