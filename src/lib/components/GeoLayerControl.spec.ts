import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import GeoLayerControl from './GeoLayerControl.svelte';
import { appState, resetAppStateForTests } from '$lib/stores/appStore.svelte';

describe('GeoLayerControl', () => {
	it('renders options for each geo layer', () => {
		resetAppStateForTests();
		const { container } = render(GeoLayerControl);

		const select = container.querySelector('select');
		expect(select).toBeInTheDocument();
		expect(screen.getByRole('option', { name: /Wards?/i })).toBeInTheDocument();
		expect(screen.getByRole('option', { name: /ZIP Codes/i })).toBeInTheDocument();
	});

	it('updates appState when selection changes', async () => {
		resetAppStateForTests();
		render(GeoLayerControl);

		const select = screen.getByRole('combobox');
		expect(appState.selectedLayerId).toBe('wards');

		await fireEvent.change(select, { target: { value: 'zips' } });
		expect(appState.selectedLayerId).toBe('zips');
	});
});
