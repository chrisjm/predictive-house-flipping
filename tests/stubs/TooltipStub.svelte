<script lang="ts">
	export let mouseX: number;
	export let mouseY: number;

	const historyKey = '__tooltipHistory';
	const history = ((globalThis as any)[historyKey] ??= []);

	$: history.push({ mouseX, mouseY });
</script>

<div data-testid="tooltip-stub"></div>
