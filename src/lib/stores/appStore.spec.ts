import { beforeEach, describe, expect, it } from 'vitest';

import { appState, resetAppStateForTests } from './appStore.svelte';

describe('appState', () => {
	beforeEach(() => {
		resetAppStateForTests();
	});

	it('initializes with sensible defaults', () => {
		expect(appState.selectedYear).toBe(2022);
		expect(appState.selectedLayerId).toBe('wards');
		expect(appState.selectedPropertyType).toBe('house');
		expect(appState.selectedInsightId).toBe('predicted_flip_rate');
		expect(appState.hoveredGeo).toBeNull();
		expect(appState.selectedGeo).toBeNull();
	});

	it('allows mutating selection fields', () => {
		appState.selectedYear = 2015;
		appState.selectedLayerId = 'tracts';
		appState.selectedPropertyType = 'condo';

		expect(appState.selectedYear).toBe(2015);
		expect(appState.selectedLayerId).toBe('tracts');
		expect(appState.selectedPropertyType).toBe('condo');
	});
});
