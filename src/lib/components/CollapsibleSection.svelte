<script lang="ts">
	import { appState } from '$lib/stores/appStore.svelte';
	import { slide } from 'svelte/transition';
	import type { Snippet } from 'svelte';

	interface CollapsibleSectionProps {
		title: string;
		children: Snippet;
		dataTour?: string;
		showYear?: boolean;
		startOpen?: boolean;
	}

	let {
		title,
		children,
		dataTour,
		showYear = true,
		startOpen = false
	}: CollapsibleSectionProps = $props();

	const dataTourToggle = dataTour ? `${dataTour}-toggle` : undefined;
	const dataTourContent = dataTour ? `${dataTour}-content` : undefined;

	let isOpen = $state(startOpen);

	function toggle() {
		isOpen = !isOpen;
	}
</script>

<div
	class="mb-3 overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-700"
	data-tour={dataTour}
>
	<div class="flex items-center justify-between bg-gray-50 px-3 py-2 dark:bg-gray-800/50">
		<h3 class="text-xs font-bold tracking-wider text-gray-500 uppercase dark:text-gray-400">
			{title}
			{#if showYear}
				<span>({appState.selectedYear})</span>
			{/if}
		</h3>

		<!-- Toggle Button Idea Credit: https://svelte.dev/playground/0ecfa0d6abb94dff9fc997cb74dce901?version=5.1.12 -->
		<button
			onclick={toggle}
			type="button"
			role="switch"
			aria-checked={isOpen}
			aria-label="Toggle {title}"
			data-tour={dataTourToggle}
			class="relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none dark:focus:ring-offset-gray-900 {isOpen
				? 'bg-blue-600'
				: 'bg-gray-300 dark:bg-gray-600'}"
		>
			<span
				aria-hidden="true"
				class="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out {isOpen
					? 'translate-x-4'
					: 'translate-x-0'}"
			></span>
		</button>
	</div>

	{#if isOpen}
		<div
			transition:slide={{ duration: 200 }}
			class="border-t border-gray-100 p-3 dark:border-gray-600"
			data-tour={dataTourContent}
		>
			{@render children()}
		</div>
	{/if}
</div>
