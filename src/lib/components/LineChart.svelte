<script lang="ts">
	import { Svg, Axis, Highlight, Tooltip, LineChart, Spline, Grid } from 'layerchart';
	import { scaleBand, scaleLinear } from 'd3-scale';
	import { format } from 'd3-format';
	import type { GeoPrediction } from '$lib/stores/appStore.svelte';

	const formatComma = format(',');

	interface StackedBarChartProps {
		data: GeoPrediction[];
		title: string;
		primaryKey: keyof GeoPrediction;
		primaryLabel: string;
		secondaryKey: keyof GeoPrediction;
		secondaryLabel: string;
	}

	let {
		data,
		title,
		primaryKey,
		primaryLabel,
		secondaryKey,
		secondaryLabel
	}: StackedBarChartProps = $props();

	const margin = { top: 10, right: 10, bottom: 30, left: 20 };

	function getNumericValue(value: GeoPrediction[keyof GeoPrediction]) {
		return typeof value === 'number' && Number.isFinite(value) ? value : 0;
	}

	function formatValue(value: GeoPrediction[keyof GeoPrediction]) {
		return formatComma(getNumericValue(value));
	}

	const maxValue = $derived(
		data.length
			? Math.max(
					...data.map((d) =>
						Math.max(getNumericValue(d[primaryKey]), getNumericValue(d[secondaryKey]))
					)
				)
			: 0
	);

	const yDomainMax = $derived(Math.max(maxValue + 1.1, 1));
</script>

<!-- NOTE: Need to specify the height not using a variable for TailwindCSS reasons -->
<div class="h-[160px]">
	<h4 class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
		{title}
	</h4>
	<div class="flex items-center gap-2 text-xs">
		<div class="flex items-center gap-1">
			<div class="h-1 w-3 rounded-full bg-red-500 opacity-70"></div>
			<span class="text-gray-600 dark:text-gray-400">{primaryLabel}</span>
		</div>
		<div class="flex items-center gap-1">
			<div class="h-1 w-3 rounded-full bg-blue-500 opacity-70"></div>
			<span class="text-gray-600 dark:text-gray-400">{secondaryLabel}</span>
		</div>
	</div>
	<LineChart
		{data}
		x="year"
		xScale={scaleBand().padding(0.2)}
		yScale={scaleLinear()}
		yDomain={[0, yDomainMax]}
		padding={margin}
		tooltip={{ mode: 'bisect-x' }}
	>
		<Svg>
			<Grid y class="fill-gray-900 text-[10px] dark:fill-white" />
			<Axis placement="left" grid rule class="fill-gray-900 text-[10px] dark:fill-white" />
			<Axis
				placement="bottom"
				grid
				rule
				ticks={2}
				textAnchor="middle"
				class="fill-gray-900 text-[10px] dark:fill-white"
			/>
			<Spline y={primaryKey} class="stroke-red-500 stroke-3 opacity-70" />
			<Spline y={secondaryKey} class="stroke-blue-500 stroke-3 opacity-70" />
			<Highlight area={{ fillOpacity: 0.3, class: 'fill-red-500' }} />
		</Svg>
		<Tooltip.Root let:data class="rounded bg-white p-2 text-xs shadow-lg dark:bg-gray-800">
			<Tooltip.Header class="mb-1 font-semibold">{data.year}</Tooltip.Header>
			<Tooltip.List class="space-y-0.5">
				<Tooltip.Item
					label={primaryLabel}
					value={formatValue(data[primaryKey])}
					color="oklch(63.7% 0.237 25.331)"
					classes={{ color: 'opacity-70' }}
				/>
				<Tooltip.Item
					label={secondaryLabel}
					value={formatValue(data[secondaryKey])}
					color="oklch(62.3% 0.214 259.815)"
					classes={{ color: 'opacity-70' }}
				/>
				<Tooltip.Item
					label="Difference"
					value={formatComma(
						getNumericValue(data[primaryKey]) - getNumericValue(data[secondaryKey])
					)}
					valueClass="text-gray-600 dark:text-gray-400"
				/>
			</Tooltip.List>
		</Tooltip.Root>
	</LineChart>
</div>
