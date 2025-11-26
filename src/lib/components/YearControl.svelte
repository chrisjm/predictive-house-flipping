<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { ChevronLeft, ChevronRight } from 'lucide-svelte';

	const MIN_YEAR = 2006;
	const MAX_YEAR = 2022;

	const years = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => MAX_YEAR - i);

	function onYearChange(e: Event) {
		const target = e.currentTarget as HTMLSelectElement;
		appState.selectedYear = Number(target?.value);
	}

	function previousYear() {
		if (appState.selectedYear && appState.selectedYear > MIN_YEAR) {
			appState.selectedYear--;
		}
	}

	function nextYear() {
		if (appState.selectedYear && appState.selectedYear < MAX_YEAR) {
			appState.selectedYear++;
		}
	}
</script>

<div class="flex w-full items-center gap-1">
	<button
		onclick={previousYear}
		disabled={appState.selectedYear === MIN_YEAR}
		class="flex h-[42px] w-[42px] items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
		aria-label="Previous Year"
		title="Previous Year"
	>
		<ChevronLeft size={18} />
	</button>

	<div class="flex-1">
		<select
			name="year_control"
			id="year_control"
			aria-label="Select year"
			class="focus:ring-opacity-50 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200"
			value={appState.selectedYear}
			onchange={onYearChange}
		>
			{#each years as year (year)}
				<option value={year}>{year}</option>
			{/each}
		</select>
	</div>

	<button
		onclick={nextYear}
		disabled={appState.selectedYear === MAX_YEAR}
		class="flex h-[42px] w-[42px] items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm hover:bg-gray-50 focus:ring-2 focus:ring-blue-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
		aria-label="Next Year"
		title="Next Year"
	>
		<ChevronRight size={18} />
	</button>
</div>
