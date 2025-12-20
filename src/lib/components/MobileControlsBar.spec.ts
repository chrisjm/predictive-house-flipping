import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { tick } from 'svelte';
import { beforeEach, describe, expect, it } from 'vitest';

import MobileControlsBar from './MobileControlsBar.svelte';
import { appState, resetAppStateForTests } from '$lib/stores/appStore.svelte';
import type { GeoPrediction } from '$lib/stores/appStore.svelte';

describe('MobileControlsBar', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedLayerId = 'wards';
		appState.selectedYear = 2022;
		appState.selectedPropertyType = 'house';
		appState.selectedInsightId = 'predicted_flip_rate';
		appState.selectedGeo = {
			geoId: '1',
			geoName: 'Ward 1',
			geographicLevel: 'ward',
			predictedFlipRate: 0,
			observedFlipRate: 0,
			predictedFlips: 0,
			observedFlips: 0,
			totalProperties: 0,
			totalSales: 0,
			year: 2022
		} satisfies GeoPrediction;
	});

	it('shows summary labels with current selections', () => {
		render(MobileControlsBar);

		expect(screen.getByText('Filters')).toBeInTheDocument();
		expect(screen.getByText('Ward')).toBeInTheDocument();
		expect(screen.getByText(/2022/)).toBeInTheDocument();
		expect(screen.getByText(/House/)).toBeInTheDocument();
		expect(screen.getByText(/Predicted flip rate/)).toBeInTheDocument();
	});

	it('toggles filters panel open/closed when clicking button', async () => {
		const user = userEvent.setup();
		render(MobileControlsBar);

		const toggle = screen.getByRole('button', { name: /Filters/ });
		expect(screen.queryByLabelText('Geo Boundary')).not.toBeInTheDocument();

		await user.click(toggle);
		expect(screen.getByLabelText('Geo Boundary')).toBeInTheDocument();

		await user.click(toggle);
		expect(screen.queryByLabelText('Geo Boundary')).not.toBeInTheDocument();
	});

	it('auto-closes when selected geo becomes null', async () => {
		const user = userEvent.setup();
		render(MobileControlsBar);

		await user.click(screen.getByRole('button', { name: /Filters/ }));
		expect(screen.getByLabelText('Geo Boundary')).toBeInTheDocument();

		appState.selectedGeo = null;
		await tick();

		expect(screen.queryByLabelText('Geo Boundary')).not.toBeInTheDocument();
	});
});
