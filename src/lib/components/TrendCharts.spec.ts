import { render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';

import TrendCharts from './TrendCharts.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

vi.mock('driver.js/dist/driver.css', () => ({}));

const fetchTrendsMock = vi.fn();

vi.mock('$lib/stores/trendStore.svelte', () => ({
	fetchTrends: (...args: unknown[]) => fetchTrendsMock(...args)
}));

const trendData: GeoPrediction[] = [
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2021,
		totalProperties: 120,
		totalSales: 60,
		predictedFlips: 5,
		observedFlips: 3,
		predictedFlipRate: 0.041,
		observedFlipRate: 0.025
	},
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2022,
		totalProperties: 130,
		totalSales: 70,
		predictedFlips: 6,
		observedFlips: 4,
		predictedFlipRate: 0.045,
		observedFlipRate: 0.027
	}
];

describe('TrendCharts', () => {
	it('shows loading indicator while fetching', () => {
		let resolvePromise: (value: GeoPrediction[]) => void = () => {};
		fetchTrendsMock.mockReturnValueOnce(new Promise((resolve) => (resolvePromise = resolve)));

		render(TrendCharts, { props: { geoId: '1' } });
		expect(screen.getByAltText('Loading...')).toBeInTheDocument();

		resolvePromise(trendData);
	});

	it('renders line chart when data loads', async () => {
		fetchTrendsMock.mockResolvedValueOnce(trendData);

		render(TrendCharts, { props: { geoId: '1' } });

		await waitFor(() => {
			expect(screen.getByText('Observed vs Predicted Flips')).toBeInTheDocument();
		});
	});

	it('shows empty state if fetch returns no rows', async () => {
		fetchTrendsMock.mockResolvedValueOnce([]);

		render(TrendCharts, { props: { geoId: '1' } });

		await waitFor(() => {
			expect(screen.getByText('No trend data available for this area.')).toBeInTheDocument();
		});
	});

	it('shows error message if fetch fails', async () => {
		fetchTrendsMock.mockRejectedValueOnce(new Error('boom'));

		render(TrendCharts, { props: { geoId: '1' } });

		await waitFor(() => {
			expect(screen.getByText(/Error loading trend data/i)).toBeInTheDocument();
		});
	});
});
