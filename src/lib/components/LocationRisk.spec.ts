import { render, screen, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import LocationRisk from './LocationRisk.svelte';
import { appState, resetAppStateForTests, type GeoPrediction } from '$lib/stores/appStore.svelte';
import * as trendStore from '$lib/stores/trendStore.svelte';

const samplePrediction: GeoPrediction = {
	geoId: '123',
	geoName: 'Sample',
	geographicLevel: 'ward',
	year: 2022,
	predictedFlipRate: 0.1,
	observedFlipRate: 0.05,
	predictedFlips: 0,
	observedFlips: 0,
	totalProperties: 0,
	totalSales: 0,
	avgWalkabilityScore: 55,
	avgTimeSinceLastSale: 180,
	avgAirportNoise: 1.4,
	avgFloodRisk: 0.2
};

const sampleData: GeoPrediction[] = [samplePrediction];

describe('LocationRisk', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedGeo = samplePrediction;
	});

	it('shows loading indicator while fetching', async () => {
		let resolveFetch: (value: GeoPrediction[]) => void;
		const pending = new Promise<GeoPrediction[]>((resolve) => {
			resolveFetch = resolve;
		});
		const fetchSpy = vi.spyOn(trendStore, 'fetchTrends').mockReturnValue(pending);

		render(LocationRisk, { props: { geoId: '123' } });

		expect(screen.getByAltText('Loading...')).toBeInTheDocument();
		expect(fetchSpy).toHaveBeenCalledWith('123');

		resolveFetch!(sampleData);
		await tick();
		await waitFor(() => expect(screen.queryByAltText('Loading...')).not.toBeInTheDocument());
	});

	it('renders metrics when data is returned', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue(sampleData);

		render(LocationRisk, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('Walkability')).toBeInTheDocument();
		});
		expect(screen.getByText('Airport Noise')).toBeInTheDocument();
	});

	it('shows empty state when no data available', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue([]);

		render(LocationRisk, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('No trend data available.')).toBeInTheDocument();
		});
	});
});
