import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import StackedBarChart from './StackedBarChart.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

const stackedData: GeoPrediction[] = [
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2021,
		totalSales: 100,
		observedFlips: 4,
		predictedFlips: 6,
		totalProperties: 150,
		predictedFlipRate: 0.04,
		observedFlipRate: 0.03
	},
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2022,
		totalSales: 150,
		observedFlips: 5,
		predictedFlips: 7,
		totalProperties: 170,
		predictedFlipRate: 0.041,
		observedFlipRate: 0.029
	}
];

describe('StackedBarChart', () => {
	it('renders stacked chart with provided labels', () => {
		render(StackedBarChart, {
			props: {
				data: stackedData,
				title: 'Predicted vs Observed',
				primaryKey: 'predictedFlips',
				primaryLabel: 'Predicted',
				secondaryKey: 'observedFlips',
				secondaryLabel: 'Observed'
			}
		});

		expect(screen.getByText('Predicted vs Observed')).toBeInTheDocument();
		expect(document.querySelector('svg')).toBeTruthy();
	});

	it('handles empty data without crashing', () => {
		const { container } = render(StackedBarChart, {
			props: {
				data: [],
				title: 'Empty Chart',
				primaryKey: 'predictedFlips',
				primaryLabel: 'Predicted',
				secondaryKey: 'observedFlips',
				secondaryLabel: 'Observed'
			}
		});

		expect(container.firstElementChild).toBeTruthy();
	});
});
