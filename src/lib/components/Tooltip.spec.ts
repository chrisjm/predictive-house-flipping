import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Tooltip from './Tooltip.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';

const baseGeo: GeoPrediction = {
	geoId: '1',
	geoName: 'Sample Area',
	geographicLevel: 'ward',
	year: 2022,
	totalProperties: 100,
	totalSales: 40,
	predictedFlips: 5,
	observedFlips: 4,
	predictedFlipRate: 0.05,
	observedFlipRate: 0.04
};

describe('Tooltip', () => {
	it('renders predicted flips and median sale price when data is present', () => {
		resetAppStateForTests();
		appState.tooltipGeo = {
			...baseGeo,
			medianSalePrice: 350000
		};

		render(Tooltip, { props: { mouseX: 10, mouseY: 20 } });

		expect(screen.getByText('Sample Area')).toBeInTheDocument();
		expect(screen.getByText(/Predicted Flips/i)).toBeInTheDocument();
		expect(screen.getByText(/350,000/)).toBeInTheDocument();
	});

	it('shows fallback text when predictedFlips is missing', () => {
		resetAppStateForTests();
		appState.tooltipGeo = { ...baseGeo };
		(appState.tooltipGeo as unknown as { predictedFlips?: number }).predictedFlips = undefined;

		render(Tooltip, { props: { mouseX: 0, mouseY: 0 } });

		expect(screen.getByText('No prediction data available')).toBeInTheDocument();
	});

	it('renders nothing when tooltipGeo is null', () => {
		resetAppStateForTests();
		appState.tooltipGeo = null;

		const { container } = render(Tooltip, { props: { mouseX: 0, mouseY: 0 } });

		expect(container.childElementCount).toBe(0);
	});
});
