<script lang="ts">
	export let mouseX: number;
	export let mouseY: number;

	type TooltipCoords = { mouseX: number; mouseY: number };
	type GlobalWithTooltipHistory = typeof globalThis & {
		__tooltipHistory: TooltipCoords[];
	};

	const historyKey: keyof GlobalWithTooltipHistory = '__tooltipHistory';
	const history = ((globalThis as GlobalWithTooltipHistory)[historyKey] ??= []);

	$: history.push({ mouseX, mouseY });
</script>

<div data-testid="tooltip-stub"></div>
