<script lang="ts">
	import { Popover } from 'svelte-ux';
	import type { Snippet } from 'svelte';

	let {
		relative = true,
		name,
		children
	}: {
		relative?: boolean;
		name: string;
		children?: Snippet;
	} = $props();

	let open = $state<boolean>(false);

	function handleClick() {
		open = !open;
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->

<span class="{relative ? 'relative' : ''} z-[100]" data-testid="credits-popup-wrapper">
	<Popover placement="top" offset={2} class="z-[100]" bind:open>
		<div class="relative">
			{@render children?.()}
		</div>
	</Popover>
	<span
		onclick={handleClick}
		class="cursor-pointer text-gray-400 underline decoration-dotted transition-colors hover:text-blue-600"
	>
		{name}
	</span>
</span>
