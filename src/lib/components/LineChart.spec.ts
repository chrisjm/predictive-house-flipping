import { render, screen } from '@testing-library/svelte';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import LineChart from './LineChart.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

const baseData: GeoPrediction[] = [
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2021,
		totalProperties: 150,
		totalSales: 80,
		predictedFlips: 6,
		observedFlips: 4,
		predictedFlipRate: 0.04,
		observedFlipRate: 0.026
	},
	{
		geoId: '1',
		geoName: 'Area 1',
		geographicLevel: 'ward',
		year: 2022,
		totalProperties: 160,
		totalSales: 90,
		predictedFlips: 7,
		observedFlips: 5,
		predictedFlipRate: 0.043,
		observedFlipRate: 0.028
	}
];

const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect');

beforeAll(() => {
	rectSpy.mockReturnValue({
		width: 320,
		height: 180,
		top: 0,
		left: 0,
		bottom: 180,
		right: 320,
		x: 0,
		y: 0,
		toJSON() {
			return {};
		}
	} as DOMRect);
});

afterAll(() => {
	rectSpy.mockRestore();
});

function renderChart(data: GeoPrediction[]) {
	return render(LineChart, {
		props: {
			data,
			title: 'Observed vs Predicted',
			primaryKey: 'predictedFlips',
			primaryLabel: 'Predicted',
			secondaryKey: 'observedFlips',
			secondaryLabel: 'Observed'
		}
	});
}

describe('LineChart', () => {
	it('renders title and svg when provided with data', () => {
		renderChart(baseData);

		expect(screen.getByText('Observed vs Predicted')).toBeInTheDocument();
		expect(document.querySelector('svg')).toBeTruthy();
	});

	it('gracefully handles invalid numeric values', () => {
		const messyData: GeoPrediction[] = [
			{
				...baseData[0],
				predictedFlips: Number.NaN,
				observedFlips: undefined as unknown as number
			}
		];

		const { container } = renderChart(messyData);

		expect(container.firstElementChild).toBeTruthy();
		expect(document.querySelector('svg')).toBeTruthy();
	});
});
