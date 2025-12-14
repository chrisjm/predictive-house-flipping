<script lang="ts">
	import { Popover } from 'svelte-ux';
	import { Info } from 'lucide-svelte';
	import type { YearMetric } from '$lib/stores/appStore.svelte';
	import { format } from 'd3-format';
	import { scaleLinear } from 'd3-scale';

	const formatPercent = format('.1%');

	let { metrics, year }: { metrics: YearMetric | undefined; year: number } = $props();

	let open = $state<boolean>(false);

	let maxGood = $derived(
		Math.max(metrics?.confusionMatrix.tn ?? 0, metrics?.confusionMatrix.tp ?? 0)
	);
	let maxBad = $derived(
		Math.max(metrics?.confusionMatrix.fn ?? 0, metrics?.confusionMatrix.fp ?? 0)
	);
	function getBgColor(type: 'good' | 'bad', value: number) {
		const max = type === 'good' ? maxGood : maxBad;
		// Copied from TailwindCSS
		// https://tailwindcss.com/docs/colors
		const range =
			type === 'good'
				? ['oklch(98.2% 0.018 155.826)', 'oklch(62.7% 0.194 149.214)'] // green-50 -> green-600
				: ['oklch(97.1% 0.013 17.38)', 'oklch(57.7% 0.245 27.325)']; // red-50 -> red-600
		// @ts-expect-error d3 scale typing with color strings
		return scaleLinear().domain([0, max]).range(range)(value);
	}

	function getTextColor(type: 'good' | 'bad', value: number) {
		const max = type === 'good' ? maxGood : maxBad;
		// Check if 60% saturated
		return value > max * 0.6 ? 'text-white' : 'text-grey-500';
	}
</script>

<div class="inline-block">
	<Popover placement="top" autoPlacement offset={8} bind:open>
		<div
			class="w-[340px] rounded border bg-white p-4 text-sm text-gray-800 shadow-xl"
			data-tour="model-accuracy-popover"
		>
			<div class="mb-4 border-b pb-2">
				<h3 class="text-base font-bold text-gray-900">Model Accuracy ({year})</h3>
				<p class="text-xs text-gray-500">City-wide performance</p>
			</div>

			{#if metrics}
				<div class="mb-5">
					<div class="mb-1 text-xs font-semibold text-gray-500">Confusion Matrix</div>
					<div class="grid grid-cols-[auto_1fr_1fr] gap-2 text-center">
						<div class="col-start-2 text-xs text-gray-500">Pred: NO</div>
						<div class="col-start-3 text-xs text-gray-500">Pred: YES</div>
						<div
							class="col-start-1 row-start-2 flex items-center justify-end pr-2 text-xs font-medium text-gray-500"
						>
							No Flip
						</div>
						<div
							class="flex flex-col items-center justify-center border p-2"
							style:background-color={getBgColor('good', metrics.confusionMatrix.tn)}
							style:color={getTextColor('good', metrics.confusionMatrix.tn)}
						>
							<span class="text-lg font-bold">{metrics.confusionMatrix.tn}</span>
							<span class="text-[10px] opacity-80">True Negative</span>
						</div>
						<div
							class="flex flex-col items-center justify-center border p-2"
							style:background-color={getBgColor('bad', metrics.confusionMatrix.fp)}
							style:color={getTextColor('bad', metrics.confusionMatrix.fp)}
						>
							<span class="text-lg font-bold">{metrics.confusionMatrix.fp}</span>
							<span class="text-xs">False Positive</span>
						</div>
						<div
							class="col-start-1 row-start-3 flex items-center justify-end pr-2 text-xs font-medium text-gray-500"
						>
							Flip
						</div>
						<div
							class="flex flex-col items-center justify-center border p-2"
							style:background-color={getBgColor('bad', metrics.confusionMatrix.fn)}
							style:color={getTextColor('bad', metrics.confusionMatrix.fn)}
						>
							<span class="text-lg font-bold">{metrics.confusionMatrix.fn}</span>
							<span class="text-xs">False Negative</span>
						</div>
						<div
							class="flex flex-col items-center justify-center border p-2"
							style:background-color={getBgColor('good', metrics.confusionMatrix.tp)}
							style:color={getTextColor('good', metrics.confusionMatrix.tp)}
						>
							<span class="text-lg font-bold">{metrics.confusionMatrix.tp}</span>
							<span class="text-xs">True Positive</span>
						</div>
					</div>
				</div>
				<div>
					<div class="mb-2 text-xs font-semibold text-gray-500">Evaluation Metrics</div>
					<div class="space-y-2 rounded-md bg-gray-50 p-3">
						<div class="flex justify-between">
							<span class="text-gray-600">Balanced Accuracy</span>
							<span class="font-mono font-bold"
								>{formatPercent(metrics.evals.balancedAccuracy)}</span
							>
						</div>
						<div class="flex justify-between">
							<span class="text-gray-600"
								>Precision <span class="text-[10px] text-gray-400">(How good are we?)</span></span
							>
							<span class="font-mono font-bold">{formatPercent(metrics.evals.precision)}</span>
						</div>
						<div class="flex justify-between">
							<span class="text-gray-600"
								>Sensitivity <span class="text-[10px] text-gray-400"
									>(Did we find all the flips?)</span
								></span
							>
							<span class="font-mono font-bold">{formatPercent(metrics.evals.sensitivity)}</span>
						</div>
						<div class="flex justify-between">
							<span class="text-gray-600">F1 Score</span>
							<span class="font-mono font-bold">{formatPercent(metrics.evals.f1Score)}</span>
						</div>
					</div>
				</div>
			{:else}
				<div class="py-4 text-center text-gray-400 italic">
					No metrics available for {year}
				</div>
			{/if}
		</div>
	</Popover>
	<button
		onclick={() => (open = !open)}
		class="text-gray-400 transition-colors hover:text-blue-600"
		data-tour="model-accuracy-trigger"
		title="View Model Performance"
	>
		<Info size={16} />
	</button>
</div>
