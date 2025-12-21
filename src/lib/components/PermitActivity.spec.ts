import { render, screen, waitFor } from '@testing-library/svelte';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PermitActivity from './PermitActivity.svelte';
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
	avgPermitFee: 1500,
	totalRenoPermits: 12,
	totalNewBuildPermits: 3,
	totalElectricalPermits: 9,
	totalPlumbingPermits: 7,
	totalStructuralPermits: 2,
	totalDemoPermits: 1
};

const sampleData: GeoPrediction[] = [samplePrediction];

describe('PermitActivity', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedGeo = samplePrediction;
		appState.selectedPropertyType = 'house';
	});

	it('shows loading indicator while fetching data', async () => {
		let resolveFetch: (value: GeoPrediction[]) => void;
		const pending = new Promise<GeoPrediction[]>((resolve) => {
			resolveFetch = resolve;
		});
		const fetchSpy = vi.spyOn(trendStore, 'fetchTrends').mockReturnValue(pending);

		render(PermitActivity, { props: { geoId: '123' } });

		expect(screen.getByAltText('Loading...')).toBeInTheDocument();
		expect(fetchSpy).toHaveBeenCalledWith('123');

		resolveFetch!(sampleData);
		await tick();
		await waitFor(() => expect(screen.queryByAltText('Loading...')).not.toBeInTheDocument());
	});

	it('renders permit metrics for non-condo property types', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue(sampleData);

		render(PermitActivity, { props: { geoId: '123' } });

		await waitFor(() => expect(screen.getByText('Avg Permit Fee')).toBeInTheDocument());
		expect(screen.getByText('Renovations')).toBeInTheDocument();
		expect(screen.getByText('Demolition')).toBeInTheDocument();
	});

	it('shows condo message instead of metrics when property type is condo', async () => {
		appState.selectedPropertyType = 'condo';
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue(sampleData);

		render(PermitActivity, { props: { geoId: '123' } });

		await waitFor(() =>
			expect(screen.getByText('No Permit Activity Data for Condos')).toBeInTheDocument()
		);
		expect(screen.queryByText('Avg Permit Fee')).not.toBeInTheDocument();
	});

	it('shows empty message when no data is returned', async () => {
		vi.spyOn(trendStore, 'fetchTrends').mockResolvedValue([]);

		render(PermitActivity, { props: { geoId: '123' } });

		await waitFor(() => {
			expect(screen.getByText('No trend data available.')).toBeInTheDocument();
		});
	});
});
