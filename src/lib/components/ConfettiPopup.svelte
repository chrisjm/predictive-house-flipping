<script lang="ts">
	import { tick } from 'svelte';
	import Confetti from 'svelte-confetti';
	import { Popover } from 'svelte-ux';

	let { toggleOnce = true, relative = true, children, name } = $props();

	let active = $state<boolean>(false);
	let open = $state<boolean>(false);
	let hasFired = false;

	async function handleClick() {
		const next = !open;
		open = next;

		if (!next) {
			active = false;
			return;
		}

		if (toggleOnce) {
			if (hasFired) return;
			hasFired = true;
		}

		active = false;
		await tick();
		active = true;
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->

<span class="{relative ? 'relative' : ''} z-[90]">
	<Popover placement="top" offset={2} bind:open>
		<div class="relative z-[100]">
			{@render children?.()}
		</div>
	</Popover>
	<span
		onclick={handleClick}
		class="cursor-pointer text-gray-400 underline decoration-dotted transition-colors hover:text-blue-600"
	>
		{name}
	</span>

	{#if active}
		<div class="absolute top-[50%] left-[50%] z-[100]">
			<Confetti cone amount={100} />
		</div>
	{/if}
</span>
