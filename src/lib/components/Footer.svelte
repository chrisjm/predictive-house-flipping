<script lang="ts">
	import { AtomIcon, FolderKanban, Hammer, Heart, Search, Sun } from 'lucide-svelte';
	import ConfettiPopup from './ConfettiPopup.svelte';
	import Colonphon from './Colonphon.svelte';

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

	const acknowledgements = [];

	let isOpen = $state(false);

	function toggleOpen() {
		isOpen = !isOpen;
	}

	function close() {
		isOpen = false;
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') close();
	}
</script>

<svelte:window onkeydown={handleKeyDown} />

<footer
	class="relative z-[60] border-t border-gray-300 bg-blue-50 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
>
	{#if isOpen}
		<button
			type="button"
			class="fixed inset-0 z-[70] cursor-default"
			onclick={close}
			aria-label="Close credits"
		></button>
	{/if}

	{#if isOpen}
		<div
			class="absolute right-0 bottom-full left-0 z-[80] max-h-[55vh] overflow-auto border-t border-gray-300 bg-blue-50 p-3 text-xs text-gray-600 shadow-lg dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
		>
			<div class="flex items-start justify-between gap-3">
				<div class="font-medium">
					Originally built for CSE 6242: Data Analysis & Visualization (Fall 2025) Team 84
				</div>
				<button type="button" class="underline" onclick={close}>Close</button>
			</div>

			<div class="mt-1">
				<strong>Credits:</strong>
				{#each credits as credit, index (credit.name)}
					<ConfettiPopup name={credit.name}>
						<div
							class="relative z-[90] flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
						>
							<credit.icon class={credit.iconClass} strokeWidth={2} size="24" />
							<span>{credit.description}</span>
						</div>
					</ConfettiPopup>{#if index < credits.length - 1},{/if}
				{/each}
			</div>
		</div>
	{/if}

	<div class="relative z-[90]">
		<Colonphon showBorder={false}>
			<span class="mx-2">·</span>
			<button
				type="button"
				class="underline hover:text-blue-500"
				onclick={toggleOpen}
				aria-expanded={isOpen}
			>
				Credits
			</button>
		</Colonphon>
	</div>
</footer>
