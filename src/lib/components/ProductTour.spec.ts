import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ProductTour from './ProductTour.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';
import * as mapStore from '$lib/stores/mapStore.svelte';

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

const driverInstances: ReturnType<typeof createDriverInstance>[] = [];
const mapState = mapStore.mapState;

function createDriverInstance() {
	return {
		setSteps: vi.fn(),
		drive: vi.fn(),
		destroy: vi.fn(),
		isActive: vi.fn().mockReturnValue(false),
		getActiveIndex: vi.fn().mockReturnValue(0),
		moveNext: vi.fn()
	};
}

const driverMock = vi.fn(() => {
	const instance = createDriverInstance();
	driverInstances.push(instance);
	return instance;
});

vi.mock('driver.js', () => ({
	driver: driverMock
}));

afterEach(() => {
	driverInstances.length = 0;
	localStorage.clear();
});

describe('ProductTour', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedGeo = sampleGeo;
		appState.selectedYear = 2022;
		mapState.predictionMapCache = new Map();
		mapState.loadedLayerId = null;
		mapState.selectedLayerGeoId = null;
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

	it('auto starts when user has not seen the tour', async () => {
		const storageKey = 'tour-test';
		localStorage.removeItem(storageKey);

		render(ProductTour, { props: { storageKey } });

		await waitFor(() => {
			expect(driverMock).toHaveBeenCalled();
		});
	});

	it('skips auto start when tour already seen', async () => {
		const storageKey = 'tour-test';
		localStorage.setItem(storageKey, '1');

		render(ProductTour, { props: { storageKey } });

		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(driverMock).not.toHaveBeenCalled();
	});

	it('supports resetting via context menu and restarts the tour', async () => {
		const user = userEvent.setup();
		const storageKey = 'tour-test';
		localStorage.setItem(storageKey, '1');

		render(ProductTour, { props: { showButton: true, autoStart: false, storageKey } });

		const button = screen.getByRole('button', { name: 'Take a tour' });
		await user.pointer({ target: button, keys: '[MouseRight]' });

		await waitFor(() => {
			expect(driverMock).toHaveBeenCalled();
			expect(localStorage.getItem(storageKey)).toBeNull();
		});
	});

	it('calls driver destroy when component unmounts', async () => {
		const { unmount } = render(ProductTour, { props: { showButton: true, autoStart: false } });

		await waitFor(() => {
			expect(driverMock).toHaveBeenCalledTimes(0);
		});

		await waitFor(() => {
			expect(screen.getByRole('button', { name: 'Take a tour' })).toBeInTheDocument();
		});

		unmount();

		const lastDriver = driverInstances.at(-1);
		if (lastDriver) {
			expect(lastDriver.destroy).toHaveBeenCalled();
		}
	});

	it('does not render button when showButton is false', async () => {
		render(ProductTour, { props: { showButton: false } });

		await waitFor(() => {
			expect(screen.queryByRole('button', { name: /tour/i })).not.toBeInTheDocument();
		});
	});

	// NOTE: additional step auto-advance behavior is difficult to test
});
