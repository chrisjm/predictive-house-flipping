<script lang="ts">
	import { Popover } from 'svelte-ux';

	let { relative = true, children, name } = $props();

	let open = $state<boolean>(false);

	async function handleClick() {
		open = !open;
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->

<span class="{relative ? 'relative' : ''} z-[100]">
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
