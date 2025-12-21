import { render, screen, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PropertyDetails from './PropertyDetails.svelte';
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
	avgBuildingSqft: 1800,
	medianYearBuilt: 1975,
	avgNumBedrooms: 3,
	avgNumBaths: 2,
	pctCentralAir: 0.6,
	pctGarageAttached: 0.4
};

const sampleData: GeoPrediction[] = [samplePrediction];

describe('PropertyDetails', () => {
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

		render(PropertyDetails, { props: { geoId: '123' } });

		expect(screen.getByAltText('Loading...')).toBeInTheDocument();
		expect(fetchSpy).toHaveBeenCalledWith('123');

		resolveFetch!(sampleData);
		await tick();
		await waitFor(() => expect(screen.queryByAltText('Loading...')).not.toBeInTheDocument());
	});

	it('renders metrics when data is returned', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue(sampleData);

		render(PropertyDetails, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('Avg Sq Ft')).toBeInTheDocument();
		});
		expect(screen.getByText('Avg Bedrooms')).toBeInTheDocument();
		expect(screen.getByText('Central Air')).toBeInTheDocument();
	});

	it('shows empty message when no data', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue([]);

		render(PropertyDetails, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('No trend data available.')).toBeInTheDocument();
		});
	});
});
