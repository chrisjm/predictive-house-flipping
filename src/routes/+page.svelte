<script lang="ts">
	import Footer from '$lib/components/Footer.svelte';
	import Header from '$lib/components/Header.svelte';
	import Map from '$lib/components/Map.svelte';
	import Sidebar from '$lib/components/Sidebar.svelte';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import MobileControlsBar from '$lib/components/MobileControlsBar.svelte';
	import MobileDetailsPanel from '$lib/components/MobileDetailsPanel.svelte';
	import ProductTour from '$lib/components/ProductTour.svelte';

	let mouseX = $state(0);
	let mouseY = $state(0);
	let pendingX = 0;
	let pendingY = 0;
	let rafId: number | null = null;

	function handleMouseMove(event: MouseEvent) {
		pendingX = event.clientX;
		pendingY = event.clientY;

		if (rafId === null) {
			rafId = requestAnimationFrame(() => {
				mouseX = pendingX;
				mouseY = pendingY;
				rafId = null;
			});
		}
	}
</script>

<svelte:window onmousemove={handleMouseMove} />

<div class="flex h-screen w-full flex-col">
	<div class="w-full">
		<Header />
	</div>
	<div class="flex-1 overflow-hidden">
		<div class="flex h-full">
			<div class="relative z-[10] w-full md:w-2/3">
				<Map />
				<div
					class="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between md:hidden"
				>
					<MobileControlsBar />
					<div class="mt-auto">
						<MobileDetailsPanel />
					</div>
				</div>
			</div>
			<div class="hidden w-1/3 md:block">
				<Sidebar />
			</div>
		</div>
	</div>
	<div class="w-full">
		<Footer />
	</div>
</div>

<Tooltip {mouseX} {mouseY} />

<ProductTour />
