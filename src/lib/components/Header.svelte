<script lang="ts">
	type HeaderProps = {
		skylineClass?: string;
	};

	const baseClasses =
		'h-16 w-full bg-white bg-[auto_100%] bg-bottom bg-repeat-x md:h-24 dark:bg-black';
	let { skylineClass = "bg-[url('/svg/skyline-v2.svg')]" }: HeaderProps = $props();
</script>

<div class={`${baseClasses} ${skylineClass}`} data-testid="header-banner"></div>
