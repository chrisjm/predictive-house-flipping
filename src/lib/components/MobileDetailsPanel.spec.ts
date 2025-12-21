import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import MobileDetailsPanel from './MobileDetailsPanel.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';

const sampleGeo: GeoPrediction = {
	geoId: '1',
	geoName: 'Gold Coast',
	geographicLevel: 'ward',
	year: 2022,
	totalProperties: 500,
	totalSales: 120,
	observedFlips: 12,
	predictedFlips: 15,
	predictedFlipRate: 0.03,
	observedFlipRate: 0.025
};

describe('MobileDetailsPanel', () => {
	it('shows CTA when no geo is selected', () => {
		resetAppStateForTests();
		appState.selectedGeo = null;

		render(MobileDetailsPanel);

		expect(
			screen.getByText('Tap a shape on the map to see predictions and details.')
		).toBeInTheDocument();
	});

	it('renders selected geo details and collapsible sections when geo present', () => {
		resetAppStateForTests();
		appState.selectedGeo = sampleGeo;
		appState.selectedYear = 2022;

		render(MobileDetailsPanel);

		expect(screen.getByText('Gold Coast')).toBeInTheDocument();
		expect(screen.getByText(/Predicted Flip Rate/i)).toBeInTheDocument();
		expect(screen.getByText('Observed (2022)')).toBeInTheDocument();
		expect(screen.getByText('Market Overview')).toBeInTheDocument();
		expect(screen.getByText('Permit Activity')).toBeInTheDocument();
	});
});
