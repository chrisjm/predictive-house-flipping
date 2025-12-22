<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/star_solid.svg';
	import type { Snippet } from 'svelte';
	let { children } = $props<{ children?: Snippet }>();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children?.()}
