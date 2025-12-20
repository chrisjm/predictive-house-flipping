import { afterEach, describe, expect, it, vi } from 'vitest';

const loadMapStore = async () => {
  return await import('./mapStore.svelte');
};

describe('mapStore', () => {
  afterEach(() => {
    vi.resetModules();
  });

  it('setBasemap removes old layer and adds new one', async () => {
    const mapModule = await loadMapStore();
    const { mapState, setBasemap, basemaps } = mapModule;

    const removeLayer = vi.fn();
    const mockMap = { removeLayer } as any;
    const newLayer = { addTo: vi.fn().mockReturnThis() } as any;
    const tileLayer = vi.fn(() => newLayer);

    mapState.mapStore = mockMap;
    mapState.leafletStore = { tileLayer } as any;

    const previousLayer = { id: 'old-layer' } as any;
    mapState.currentTileLayer = previousLayer;
    mapState.selectedBasemap = 'osm';

    setBasemap('cartodb_dark');

    expect(removeLayer).toHaveBeenCalledWith(previousLayer);
    expect(tileLayer).toHaveBeenCalledWith(
      basemaps.cartodb_dark.url,
      basemaps.cartodb_dark.options
    );
    expect(newLayer.addTo).toHaveBeenCalledWith(mockMap);
    expect(mapState.currentTileLayer?.addTo).toBe(newLayer.addTo);
    expect(mapState.selectedBasemap).toBe('cartodb_dark');
  });
});
