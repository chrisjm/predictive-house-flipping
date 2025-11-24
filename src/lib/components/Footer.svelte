<script lang="ts">
	import { AtomIcon, FolderKanban, Hammer, Heart, Search, Sun, Wrench } from 'lucide-svelte';
	import ConfettiPopup from './ConfettiPopup.svelte';
</script>

<div
	class="border-t border-gray-300 bg-blue-50 p-3 text-xs text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
>
	<div class="font-medium">CSE 6242: Data Analysis & Visualization (Fall 2025) Team 84</div>
	<div class="mt-0.5">
		<strong>Credits:</strong>
		<ConfettiPopup name="Julie Cha">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<AtomIcon class="fill-blue-500" strokeWidth={2} size="24" />
				<span>Data Analysis, Modeling & Queen of the Robots</span>
			</div>
		</ConfettiPopup>,
		<ConfettiPopup name="Mitch Hayes">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<Search class="fill-orange-500" strokeWidth={2} size="24" />
				<span>Primary Investgator, Data Munging and Analysis</span>
			</div>
		</ConfettiPopup>,
		<ConfettiPopup name="Alex Kane">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<FolderKanban class="fill-blue-500" strokeWidth={2} size="24" />
				<span>Project Management, Economics, Spatial Analysis, Modeling</span>
			</div>
		</ConfettiPopup>,
		<ConfettiPopup name="Emily McKee">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<Sun class="fill-yellow-500" strokeWidth={2} size="24" />
				<span>Python, Math, Data, Speaking, Support, Logistics</span>
			</div>
		</ConfettiPopup>,
		<ConfettiPopup name="Chris Mears">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<Hammer class="fill-green-500" strokeWidth={2} size="24" />
				<span>Data Scraping, ETL, Data Visualization, Svelte-whisperer</span>
			</div>
		</ConfettiPopup>,
		<ConfettiPopup name="Lauren Uhler">
			<div
				class="flex items-center gap-x-1 rounded bg-gray-900 px-4 py-2 text-xs text-white shadow"
			>
				<Heart class="fill-red-500" strokeWidth={2} size="24" />
				<span>Dataframes, Graphics, Writing, Python, LaTeX</span>
			</div>
		</ConfettiPopup>
	</div>
</div>
