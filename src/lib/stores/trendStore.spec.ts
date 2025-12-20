import { afterEach, describe, expect, it, vi } from 'vitest';
import { appState } from './appStore.svelte';
import { clearTrendsCache } from './trendStore.svelte';

afterEach(() => {
  vi.restoreAllMocks();
  clearTrendsCache();
});

const loadTrendStore = async () => {
  return await import('./trendStore.svelte');
};

describe('trendStore', () => {
  it('fetches trends and caches the promise', async () => {
    const sampleResponse = [{ geoId: '1', predictedFlipRate: 0.2 }];
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sampleResponse
    });
    vi.stubGlobal('fetch', fetchMock);

    appState.selectedPropertyType = 'house';
    const { fetchTrends } = await loadTrendStore();

    const first = await fetchTrends('abc');
    const second = await fetchTrends('abc');

    expect(first).toEqual(sampleResponse);
    expect(second).toEqual(sampleResponse);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/predictions/trends?geo_id=abc&property_type=house'
    );
  });

  it('clears cache when fetch fails so future attempts retry', async () => {
    const successResponse = [{ geoId: 'retry', predictedFlipRate: 0.3 }];
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => successResponse
      });
    vi.stubGlobal('fetch', fetchMock);

    const { fetchTrends } = await loadTrendStore();

    await expect(fetchTrends('xyz')).rejects.toThrow('Failed to load trends for xyz');
    const retry = await fetchTrends('xyz');

    expect(retry).toEqual(successResponse);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
