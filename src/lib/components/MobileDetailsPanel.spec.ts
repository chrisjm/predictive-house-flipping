import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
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

	it('toggles open state only when a geo is selected', async () => {
		resetAppStateForTests();
		appState.selectedGeo = sampleGeo;
		appState.selectedYear = 2022;

		const user = userEvent.setup();
		render(MobileDetailsPanel);

		const headerButton = screen.getAllByRole('button')[0];

		// Panel starts open – predictions visible
		expect(screen.getByText(/Predictions \(2022\)/i)).toBeInTheDocument();

		await user.click(headerButton);
		expect(screen.queryByText(/Predictions \(2022\)/i)).not.toBeInTheDocument();

		await user.click(headerButton);
		expect(screen.getByText(/Predictions \(2022\)/i)).toBeInTheDocument();
	});

	it('ignores toggle interaction when no geo is selected', async () => {
		resetAppStateForTests();
		appState.selectedGeo = null;
		const user = userEvent.setup();

		render(MobileDetailsPanel);

		const headerButton = screen.getAllByRole('button')[0];
		await user.click(headerButton);

		expect(
			screen.getByText('Tap a shape on the map to see predictions and details.')
		).toBeInTheDocument();
	});
});
