import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import InsightControl from './InsightControl.svelte';
import { appState, resetAppStateForTests } from '$lib/stores/appStore.svelte';

describe('InsightControl', () => {
	beforeEach(() => {
		resetAppStateForTests();
		appState.selectedInsightId = 'predicted_flip_rate';
		appState.selectedPropertyType = 'house';
	});

	it('renders insight options for the selected category', () => {
		render(InsightControl);

		const select = screen.getByRole('combobox');
		expect(select).toHaveValue('predicted_flip_rate');
		expect(screen.getByText('Predicted flip rate')).toBeInTheDocument();
		expect(screen.getByText('Predicted flip count')).toBeInTheDocument();
	});

	it('switching category updates selected insight to category default', async () => {
		const user = userEvent.setup();
		render(InsightControl);

		await user.click(screen.getByRole('button', { name: 'Market' }));
		expect(appState.selectedInsightId).toBe('total_sales');
	});

	it('select dropdown updates selected insight', async () => {
		const user = userEvent.setup();
		render(InsightControl);

		const select = screen.getByRole('combobox');
		await user.selectOptions(select, 'observed_flip_rate');

		expect(appState.selectedInsightId).toBe('observed_flip_rate');
	});
});
