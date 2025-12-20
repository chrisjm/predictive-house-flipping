import type { GeoJSON, Map as LeafletMap, TileLayer } from 'leaflet';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GeoPrediction } from './appStore.svelte';
import { appState } from './appStore.svelte';

type MapMock = Pick<LeafletMap, 'removeLayer'> & {
  removeLayer: ReturnType<typeof vi.fn>;
};

type TileLayerMock = Pick<TileLayer, 'addTo'> & {
  addTo: ReturnType<typeof vi.fn>;
};

type LeafletStoreMock = {
  tileLayer: ReturnType<typeof vi.fn>;
};

type FeatureLayerMock = {
  feature: { properties: Record<string, unknown> };
  setStyle: ReturnType<typeof vi.fn>;
  setTooltipContent: ReturnType<typeof vi.fn>;
  bringToFront: ReturnType<typeof vi.fn>;
};

type GeoJsonLayerMock = {
  eachLayer: (cb: (layer: FeatureLayerMock) => void) => void;
};

const loadMapStore = async () => {
  return await import('./mapStore.svelte');
};

describe('mapStore', () => {
  afterEach(async () => {
    const mapModule = await loadMapStore();
    const { mapState } = mapModule;
    mapState.mapStore = null;
    mapState.leafletStore = null;
    mapState.currentTileLayer = null;
    mapState.currentGeoJsonLayer = null;
    mapState.predictionMapCache = new Map();
    mapState.colorScale = null;
    mapState.currentDomain = null;
    appState.selectedGeo = null;
    vi.resetModules();
  });

  it('setBasemap removes old layer and adds new one', async () => {
    const mapModule = await loadMapStore();
    const { mapState, setBasemap, basemaps } = mapModule;

    const removeLayer = vi.fn();
    const mockMap: MapMock = { removeLayer };
    const addTo = vi.fn();
    const newLayer: TileLayerMock = { addTo };
    addTo.mockReturnValue(newLayer);
    const tileLayer = vi.fn(() => newLayer);

    mapState.mapStore = mockMap as unknown as typeof mapState.mapStore;
    mapState.leafletStore = { tileLayer } as LeafletStoreMock & typeof mapState.leafletStore;

    const previousLayer = { remove: vi.fn() } as unknown as TileLayer;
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

  it('refreshLayerHighlight updates styles and color scale', async () => {
    const mapModule = await loadMapStore();
    const { mapState, refreshLayerHighlight } = mapModule;

    const makePrediction = (geoId: string, rate: number): GeoPrediction => ({
      geoId,
      geoName: `Ward ${geoId}`,
      geographicLevel: 'ward',
      year: 2022,
      totalProperties: 100,
      totalSales: 25,
      observedFlips: 10,
      predictedFlips: 12,
      predictedFlipRate: rate,
      observedFlipRate: rate * 0.8
    });

    const predictionMap = new Map<string, Map<number, GeoPrediction>>();
    predictionMap.set('ward_1', new Map([[2022, makePrediction('1', 0.12)]]));
    predictionMap.set('ward_2', new Map([[2022, makePrediction('2', 0.05)]]));

    mapState.predictionMapCache = predictionMap as unknown as Map<
      string,
      Map<number, GeoPrediction>
    >;
    appState.selectedLayerId = 'wards';
    appState.selectedInsightId = 'predicted_flip_rate';
    appState.selectedGeo = predictionMap.get('ward_1')?.get(2022) ?? null;

    const makeLayer = (ward: string): FeatureLayerMock => ({
      feature: { properties: { ward } },
      setStyle: vi.fn(),
      setTooltipContent: vi.fn(),
      bringToFront: vi.fn()
    });

    const firstLayer = makeLayer('1');
    const secondLayer = makeLayer('2');
    const geoLayer: GeoJsonLayerMock = {
      eachLayer: (cb) => [firstLayer, secondLayer].forEach(cb)
    };

    mapState.currentGeoJsonLayer = geoLayer as unknown as GeoJSON;

    refreshLayerHighlight(2022);

    expect(mapState.colorScale).toBeTruthy();
    expect(mapState.currentDomain).toHaveLength(3);
    expect(firstLayer.setStyle).toHaveBeenCalled();
    expect(secondLayer.setStyle).toHaveBeenCalledWith(
      expect.objectContaining({
        fillColor: expect.any(String)
      })
    );
    expect(secondLayer.setTooltipContent).toHaveBeenCalled();
    expect(appState.selectedGeo?.geoId).toBe('1');
  });
});
