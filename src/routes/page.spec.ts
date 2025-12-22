import { render, screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import HeaderStub from '../../tests/stubs/HeaderStub.svelte';
import FooterStub from '../../tests/stubs/FooterStub.svelte';
import MapStub from '../../tests/stubs/MapStub.svelte';
import SidebarStub from '../../tests/stubs/SidebarStub.svelte';
import MobileControlsBarStub from '../../tests/stubs/MobileControlsBarStub.svelte';
import MobileDetailsPanelStub from '../../tests/stubs/MobileDetailsPanelStub.svelte';
import ProductTourStub from '../../tests/stubs/ProductTourStub.svelte';
import TooltipStub from '../../tests/stubs/TooltipStub.svelte';

vi.mock('$lib/components/Header.svelte', () => ({ default: HeaderStub }));
vi.mock('$lib/components/Footer.svelte', () => ({ default: FooterStub }));
vi.mock('$lib/components/Map.svelte', () => ({ default: MapStub }));
vi.mock('$lib/components/Sidebar.svelte', () => ({ default: SidebarStub }));
vi.mock('$lib/components/MobileControlsBar.svelte', () => ({
	default: MobileControlsBarStub
}));
vi.mock('$lib/components/MobileDetailsPanel.svelte', () => ({
	default: MobileDetailsPanelStub
}));
vi.mock('$lib/components/ProductTour.svelte', () => ({
	default: ProductTourStub
}));
vi.mock('$lib/components/Tooltip.svelte', () => ({ default: TooltipStub }));

type TooltipCoords = { mouseX: number; mouseY: number };
type GlobalWithTooltipHistory = typeof globalThis & {
	__tooltipHistory: TooltipCoords[];
};

const tooltipHistoryKey: keyof GlobalWithTooltipHistory = '__tooltipHistory';

import Page from './+page.svelte';

describe('Root page', () => {
	beforeEach(() => {
		(globalThis as GlobalWithTooltipHistory)[tooltipHistoryKey] = [];
	});

	it('renders the primary layout sections', () => {
		render(Page);

		expect(screen.getByTestId('header-stub')).toBeInTheDocument();
		expect(screen.getByTestId('map-stub')).toBeInTheDocument();
		expect(screen.getByTestId('sidebar-stub')).toBeInTheDocument();
		expect(screen.getByTestId('footer-stub')).toBeInTheDocument();
		expect(screen.getByTestId('product-tour-stub')).toBeInTheDocument();
	});

	it('passes mouse coordinates to Tooltip via window mousemove handler', async () => {
		const rafSpy = vi
			.spyOn(window, 'requestAnimationFrame')
			.mockImplementation((cb: FrameRequestCallback) => {
				cb(performance.now());
				return 1;
			});

		render(Page);

		window.dispatchEvent(new MouseEvent('mousemove', { clientX: 120, clientY: 80 }));

		await waitFor(() => {
			const history = (globalThis as GlobalWithTooltipHistory)[tooltipHistoryKey];
			const latest = history.at(-1);
			expect(latest).toMatchObject({ mouseX: 120, mouseY: 80 });
		});

		rafSpy.mockRestore();
	});
});
