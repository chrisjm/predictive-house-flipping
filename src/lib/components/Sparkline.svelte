<script lang="ts">
	import { Chart, Svg, Area, Tooltip, Highlight } from 'layerchart';
	import { scaleLinear, scaleTime } from 'd3-scale';
	import { format } from 'd3-format';
	import type { GeoPrediction } from '$lib/stores/appStore.svelte';

	interface Props {
		data: GeoPrediction[];
		key: keyof GeoPrediction;
		formatValue?: (val: number) => string;
		color?: string;
	}

	let {
		data,
		key,
		formatValue = (d) => format(',')(d),
		color = 'text-yellow-500'
	}: Props = $props();

	const values = $derived(data.map((d) => (d[key] as number | undefined) ?? 0));
	const minValue = $derived(Math.min(...values));
	const maxValue = $derived(Math.max(...values));
	const yDomain = $derived([minValue, maxValue]);
</script>

<div class="h-[24px] w-[100px] w-full">
	<Chart
		{data}
		x="year"
		xScale={scaleTime()}
		y={key}
		yScale={scaleLinear()}
		{yDomain}
		padding={{ top: 2, bottom: 2, left: 0, right: 0 }}
		tooltip={{ mode: 'bisect-x' }}
	>
		<Svg>
			<Area
				line={{ class: `stroke-2 ${color} fill-none` }}
				class="fill-current {color} opacity-30"
			/>
			<Highlight points lines={{ class: 'stroke-gray-400 dark:stroke-gray-200 dashed' }} />
		</Svg>

		<Tooltip.Root
			let:data
			class="pointer-events-none z-50 rounded border border-gray-200 bg-white px-2 py-1 text-xs shadow-md dark:border-gray-700 dark:bg-gray-800"
		>
			<div class="font-semibold text-gray-500 dark:text-gray-400">{data.year}</div>
			<div class="font-mono font-bold">{formatValue(data[key])}</div>
		</Tooltip.Root>
	</Chart>
</div>
