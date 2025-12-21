import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ProductTour from './ProductTour.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';

const sampleGeo: GeoPrediction = {
	geoId: '1',
	geoName: 'Sample Ward',
	geographicLevel: 'ward',
	year: 2022,
	totalProperties: 100,
	totalSales: 40,
	observedFlips: 4,
	predictedFlips: 5,
	predictedFlipRate: 0.05,
	observedFlipRate: 0.04
};

vi.mock('$app/environment', () => ({ browser: true }));
vi.mock('driver.js/dist/driver.css', () => ({}));

const driverMock = vi.fn(() => ({
	setSteps: vi.fn(),
	drive: vi.fn(),
	destroy: vi.fn(),
	isActive: vi.fn().mockReturnValue(false),
	getActiveIndex: vi.fn().mockReturnValue(0),
	moveNext: vi.fn()
}));

vi.mock('driver.js', () => ({
	driver: driverMock
}));

describe('ProductTour', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedGeo = sampleGeo;
		appState.selectedYear = 2022;
		vi.clearAllMocks();
	});

	it('renders the launch button when showButton is true', () => {
		render(ProductTour, { props: { showButton: true, autoStart: false } });

		expect(screen.getByRole('button', { name: 'Take a tour' })).toBeInTheDocument();
	});

	it('launches tour on button click', async () => {
		const user = userEvent.setup();
		render(ProductTour, { props: { showButton: true, autoStart: false } });

		const button = screen.getByRole('button', { name: 'Take a tour' });
		await user.click(button);

		await waitFor(() => {
			expect(driverMock).toHaveBeenCalled();
		});
	});

	it('does not render button when showButton is false', () => {
		render(ProductTour, { props: { showButton: false } });

		expect(screen.queryByRole('button', { name: 'Take a tour' })).not.toBeInTheDocument();
	});
});
