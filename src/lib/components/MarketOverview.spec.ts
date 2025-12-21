import { render, screen, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MarketOverview from './MarketOverview.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';
import * as trendStore from '$lib/stores/trendStore.svelte';

const samplePrediction: GeoPrediction = {
	geoId: '123',
	geoName: 'Sample Ward',
	geographicLevel: 'ward',
	year: 2022,
	totalProperties: 1000,
	totalSales: 500,
	observedFlips: 5,
	predictedFlips: 10,
	predictedFlipRate: 0.1,
	observedFlipRate: 0.05,
	medianSalePrice: 350000,
	medianHpi1qReturn: 0.12
};

const sampleData: GeoPrediction[] = [samplePrediction];

describe('MarketOverview', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedGeo = {
			...samplePrediction,
			totalProperties: 1200,
			totalSales: 550
		};
	});

	it('shows loading indicator before data resolves', async () => {
		let resolveFetch: (value: GeoPrediction[]) => void;
		const pendingPromise = new Promise<GeoPrediction[]>((resolve) => {
			resolveFetch = resolve;
		});
		const fetchSpy = vi.spyOn(trendStore, 'fetchTrends').mockReturnValue(pendingPromise);

		render(MarketOverview, { props: { geoId: '123' } });

		expect(screen.getByAltText('Loading...')).toBeInTheDocument();
		expect(fetchSpy).toHaveBeenCalledWith('123');

		resolveFetch!(sampleData);
		await tick();

		await waitFor(() => {
			expect(screen.queryByAltText('Loading...')).not.toBeInTheDocument();
		});
	});

	it('renders metrics when data is returned', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue(sampleData);

		render(MarketOverview, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('Total Properties')).toBeInTheDocument();
		});
		expect(screen.getByText('Total Sales')).toBeInTheDocument();
		expect(screen.getByText('Median Sale Price')).toBeInTheDocument();
		expect(screen.getByText('HPI Return (1Q)')).toBeInTheDocument();
	});

	it('shows empty state when no data available', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue([]);

		render(MarketOverview, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('No trend data available.')).toBeInTheDocument();
		});
	});
});
