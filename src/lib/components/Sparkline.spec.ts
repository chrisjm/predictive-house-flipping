import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Sparkline from './Sparkline.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

const sampleData: GeoPrediction[] = [
	{
		geoId: '1',
		geoName: 'Sample 1',
		geographicLevel: 'ward',
		year: 2021,
		totalSales: 200,
		predictedFlips: 5,
		observedFlips: 3,
		totalProperties: 100,
		predictedFlipRate: 0.05,
		observedFlipRate: 0.03
	},
	{
		geoId: '1',
		geoName: 'Sample 1',
		geographicLevel: 'ward',
		year: 2022,
		totalSales: 320,
		predictedFlips: 7,
		observedFlips: 5,
		totalProperties: 110,
		predictedFlipRate: 0.06,
		observedFlipRate: 0.045
	}
];

describe('Sparkline', () => {
	it('renders SVG chart when data is provided', () => {
		const { container } = render(Sparkline, {
			props: { data: sampleData, key: 'totalSales' }
		});

		expect(container.querySelector('svg')).toBeInTheDocument();
	});

	it('does not crash with empty data array', () => {
		const { container } = render(Sparkline, {
			props: { data: [], key: 'totalSales' }
		});

		expect(container.firstElementChild).toBeTruthy();
	});
});
