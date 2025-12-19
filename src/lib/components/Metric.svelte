<script lang="ts">
	import { appState, type GeoPrediction } from '$lib/stores/appStore.svelte';
	import Sparkline from './Sparkline.svelte';
	import { Popover } from 'svelte-ux';
	import type { Snippet } from 'svelte';

	let {
		data,
		title,
		description,
		key,
		formatValue,
		useTrendColors
	}: {
		data: GeoPrediction[];
		title: string;
		description?: Snippet;
		key: keyof GeoPrediction;
		formatValue: (val: number) => string;
		useTrendColors?: boolean;
	} = $props();

	let currentValue = $derived(appState.selectedGeo ? appState.selectedGeo[key] : 0);

	let maxValue = $derived(
		data && data.length > 0 ? Math.max(...data.map((d) => (d[key] as number | undefined) ?? 0)) : 0
	);

	let open = $state<boolean>(false);

	function getTextColor(val: number) {
		if (!useTrendColors) return '';
		return val < 0 ? 'text-red-600 opacity-70' : 'text-green-600 opacity-70';
	}
</script>

{#if currentValue}
	<div class="flex flex-col">
		<span class="text-xs text-gray-500 dark:text-gray-400">
			{#if description}
				<Popover bind:open autoPlacement offset={4}>
					<div class="w-[160px] rounded bg-gray-900 p-2 text-xs text-white shadow">
						{@render description?.()}
					</div>
				</Popover>
				<button
					class="cursor-pointer text-gray-400 underline decoration-dotted transition-colors hover:text-blue-600"
					onclick={() => (open = !open)}>{title}</button
				>
			{:else}
				{title}
			{/if}
		</span>
		<span class="text-lg leading-none font-bold {getTextColor(+currentValue)}">
			{formatValue(+currentValue)}
		</span>
		<div class="relative mt-1">
			<span
				class="absolute top-[-1rem] right-0 z-10 rounded bg-white/75 px-1 text-[10px] font-medium text-gray-400 backdrop-blur-[1px] dark:bg-gray-800/75"
			>
				Max: {formatValue(maxValue)}
			</span>
			<Sparkline {data} {key} {formatValue} />
		</div>
	</div>
{/if}
