<script lang="ts">
	import { AtomIcon, FolderKanban, Hammer, Heart, Search, Sun } from 'lucide-svelte';
	import ConfettiPopup from './ConfettiPopup.svelte';

	const credits = [
		{
			name: 'Julie Cha',
			icon: AtomIcon,
			iconClass: 'fill-blue-500',
			description: 'Data Analysis, Modeling & Queen of the Robots'
		},
		{
			name: 'Mitch Hayes',
			icon: Search,
			iconClass: 'fill-orange-500',
			description: 'Primary Investgator, Data Munging and Analysis'
		},
		{
			name: 'Alex Kane',
			icon: FolderKanban,
			iconClass: 'fill-blue-500',
			description: 'Project Management, Economics, Spatial Analysis, Modeling'
		},
		{
			name: 'Emily McKee',
			icon: Sun,
			iconClass: 'fill-yellow-500',
			description: 'Python, Math, Data, Speaking, Support, Logistics'
		},
		{
			name: 'Chris Mears',
			icon: Hammer,
			iconClass: 'fill-green-500',
			description: 'Data Scraping, ETL, Data Visualization, Svelte-whisperer'
		},
		{
			name: 'Lauren Uhler',
			icon: Heart,
			iconClass: 'fill-red-500',
			description: 'Dataframes, Graphics, Writing, Python, LaTeX'
		}
	];

	let isOpen = $state(false);

	function toggleOpen() {
		isOpen = !isOpen;
	}
</script>

<div
	class="border-t border-gray-300 bg-blue-50 p-3 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
>
	<div class="hidden md:block">
		<div class="font-medium">CSE 6242: Data Analysis & Visualization (Fall 2025) Team 84</div>
		<div class="mt-0.5">
			<strong>Credits:</strong>
			{#each credits as credit, index (credit.name)}
				<ConfettiPopup name={credit.name}>
					<div
						class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
					>
						<svelte:component
							this={credit.icon}
							class={credit.iconClass}
							strokeWidth={2}
							size="24"
						/>
						<span>{credit.description}</span>
					</div>
				</ConfettiPopup>{#if index < credits.length - 1},{/if}
			{/each}
		</div>
	</div>

	<div class="md:hidden">
		<button
			type="button"
			class="flex w-full items-center justify-between font-medium"
			on:click={toggleOpen}
		>
			<span>CSE 6242: Team 84 Credits</span>
			<span class="text-[0.7rem]">
				{#if isOpen}
					Hide
				{:else}
					Show
				{/if}
			</span>
		</button>

		{#if isOpen}
			<div class="mt-1">
				<strong>Credits:</strong>
				{#each credits as credit, index (credit.name)}
					<ConfettiPopup name={credit.name}>
						<div
							class="mt-1 flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
						>
							<svelte:component
								this={credit.icon}
								class={credit.iconClass}
								strokeWidth={2}
								size="24"
							/>
							<span>{credit.description}</span>
						</div>
					</ConfettiPopup>{#if index < credits.length - 1},{/if}
				{/each}
			</div>
		{/if}
	</div>
</div>
