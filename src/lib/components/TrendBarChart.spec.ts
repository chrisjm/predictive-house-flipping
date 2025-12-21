import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import TrendBarChart from './TrendBarChart.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

const trendData: GeoPrediction[] = [
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2021,
		totalSales: 120,
		predictedFlips: 6,
		observedFlips: 4,
		totalProperties: 200,
		predictedFlipRate: 0.03,
		observedFlipRate: 0.02
	},
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2022,
		totalSales: 180,
		predictedFlips: 8,
		observedFlips: 6,
		totalProperties: 210,
		predictedFlipRate: 0.038,
		observedFlipRate: 0.028
	}
];

describe('TrendBarChart', () => {
	it('renders chart title and svg when data is provided', () => {
		render(TrendBarChart, {
			props: {
				data: trendData,
				title: 'Total Sales',
				shortLabel: 'Sales',
				valueKey: 'totalSales'
			}
		});

		expect(screen.getByText('Total Sales')).toBeInTheDocument();
		expect(document.querySelector('svg')).toBeTruthy();
	});

	it('renders empty chart container when no data provided', () => {
		const { container } = render(TrendBarChart, {
			props: {
				data: [],
				title: 'Empty',
				shortLabel: 'Value',
				valueKey: 'totalSales'
			}
		});

		expect(container.firstElementChild).toBeTruthy();
	});
});
