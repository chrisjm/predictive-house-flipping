import { describe, expect, it, beforeEach, vi } from 'vitest';

const loadAppState = async () => {
  const mod = await import('./appStore.svelte');
  return mod.appState;
};

describe('appState', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('initializes with sensible defaults', async () => {
    const appState = await loadAppState();

    expect(appState.selectedYear).toBe(2022);
    expect(appState.selectedLayerId).toBe('wards');
    expect(appState.selectedPropertyType).toBe('house');
    expect(appState.selectedInsightId).toBe('predicted_flip_rate');
    expect(appState.hoveredGeo).toBeNull();
    expect(appState.selectedGeo).toBeNull();
  });

  it('allows mutating selection fields', async () => {
    const appState = await loadAppState();

    appState.selectedYear = 2015;
    appState.selectedLayerId = 'tracts';
    appState.selectedPropertyType = 'condo';

    expect(appState.selectedYear).toBe(2015);
    expect(appState.selectedLayerId).toBe('tracts');
    expect(appState.selectedPropertyType).toBe('condo');
  });
});
