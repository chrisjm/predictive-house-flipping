import type { GeoJSON, Map as LeafletMap, TileLayer } from 'leaflet';
import { SvelteMap } from 'svelte/reactivity';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GeoPrediction } from './appStore.svelte';
import { appState } from './appStore.svelte';
import { clearMapStoreCachesForTests, getPredictionData } from './mapStore.svelte';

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

	describe('getPredictionData', () => {
		afterEach(() => {
			vi.restoreAllMocks();
			clearMapStoreCachesForTests();
			appState.modelMetrics = null;
		});

		it('fetches predictions and caches them', async () => {
			const mockResponse = {
				geoData: [
					{
						geoId: '123',
						geoName: 'Ward 1',
						geographicLevel: 'ward',
						year: 2022,
						totalProperties: 100,
						totalSales: 25,
						observedFlips: 10,
						predictedFlips: 12,
						predictedFlipRate: 0.15,
						observedFlipRate: 0.1
					}
				],
				modelMetrics: {
					2022: {
						accuracy: 0.9,
						balancedAccuracy: 0.88,
						precision: 0.8,
						sensitivity: 0.7,
						f1Score: 0.75
					}
				}
			};

			const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => mockResponse });

			vi.stubGlobal('fetch', fetchMock);

			const result = await getPredictionData('ward', 'house');
			expect(Array.from(result.keys())).toContain('ward_123');
			expect(appState.modelMetrics).toEqual(mockResponse.modelMetrics);
			expect(fetchMock).toHaveBeenCalledTimes(1);

			// second call should hit cache
			const cached = await getPredictionData('ward', 'house');
			expect(cached).toBe(result);
			expect(fetchMock).toHaveBeenCalledTimes(1);
		});

		it('returns empty map when fetch fails', async () => {
			const fetchMock = vi.fn().mockResolvedValue({ ok: false, statusText: 'nope' });
			const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
			vi.stubGlobal('fetch', fetchMock);

			const result = await getPredictionData('ward', 'condo');
			expect(result.size).toBe(0);
			expect(consoleSpy).toHaveBeenCalled();
			consoleSpy.mockRestore();
		});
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

		const predictionMap = new SvelteMap<string, SvelteMap<number, GeoPrediction>>();
		predictionMap.set('ward_1', new SvelteMap([[2022, makePrediction('1', 0.12)]]));
		predictionMap.set('ward_2', new SvelteMap([[2022, makePrediction('2', 0.05)]]));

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
