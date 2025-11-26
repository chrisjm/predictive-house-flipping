<script lang="ts">
	import { Chart, Svg, Axis, Bars, Highlight, Tooltip } from 'layerchart';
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

	const margin = { top: 10, right: 10, bottom: 30, left: 10 };

	const maxValue = $derived(
		data.length
			? Math.max(
					...data.map((d) =>
						Math.max(
							(d[primaryKey] as number | undefined) ?? 0,
							(d[secondaryKey] as number | undefined) ?? 0
						)
					)
				)
			: 0
	);
</script>

<!-- NOTE: Need to specify the height not using a variable for TailwindCSS reasons -->
<div class="h-[160px]">
	<h4 class="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
		{title}
	</h4>
	<Chart
		flatData={data}
		x="year"
		xScale={scaleBand().padding(0.2)}
		y={['base', 'primaryExtra', 'secondaryExtra']}
		yScale={scaleLinear()}
		yDomain={[0, maxValue + 1.1]}
		padding={margin}
		tooltip={{ mode: 'bisect-x' }}
	>
		<Svg>
			<Axis placement="left" grid rule />
			<Axis
				placement="bottom"
				rule
				ticks={3}
				textAnchor="middle"
				class="fill-gray-900 text-[10px] dark:fill-white"
			/>
			<Bars y="base" radius={2} strokeWidth={1} class="fill-yellow-500 dark:fill-yellow-400" />
			<Bars y="primaryExtra" radius={2} strokeWidth={1} class="fill-blue-500 dark:fill-blue-400" />
			<Bars y="secondaryExtra" radius={2} strokeWidth={1} class="fill-red-500 dark:fill-red-400" />
			<Highlight area={{ fillOpacity: 0.3, class: 'fill-red-500' }} />
		</Svg>
		<Tooltip.Root let:data class="rounded bg-white p-2 text-xs shadow-lg dark:bg-gray-800">
			<Tooltip.Header class="mb-1 font-semibold">{data.year}</Tooltip.Header>
			<Tooltip.List class="space-y-0.5">
				<Tooltip.Item label={primaryLabel} value={formatComma(data[primaryKey])} />
				<Tooltip.Item label={secondaryLabel} value={formatComma(data[secondaryKey])} />
				<Tooltip.Item
					label="Difference"
					value={formatComma(data[primaryKey] - data[secondaryKey])}
					valueClass="text-gray-600 dark:text-gray-400"
				/>
			</Tooltip.List>
		</Tooltip.Root>
	</Chart>
</div>
