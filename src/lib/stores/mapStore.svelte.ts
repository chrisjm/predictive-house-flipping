import { appState, type GeoPrediction, type YearMetric, type InsightId } from './appStore.svelte';
import type { Map as LeafletMap, TileLayer, GeoJSON, Layer, LeafletEvent } from 'leaflet';
import { SvelteMap } from 'svelte/reactivity';
import { scaleLinear } from 'd3-scale';
import { format } from 'd3-format';

const formatComma = format(',');
const formatPercent = format('.1%');
const predictionCache = new SvelteMap<string, Map<string, Map<number, GeoPrediction>>>();
const metricsCache = new SvelteMap<string, Record<number, YearMetric>>();

class MapState {
	mapStore = $state<LeafletMap | null>(null);
	leafletStore = $state<typeof import('leaflet') | null>(null);
	currentTileLayer = $state<TileLayer | null>(null);
	currentGeoJsonLayer = $state<GeoJSON | null>(null);
	predictionMapCache = $state<Map<string, Map<number, GeoPrediction>>>(new SvelteMap());
	isLoading = $state<boolean>(false);
	selectedLayerGeoId = $state<string | null>(null);
	loadedLayerId = $state<GeoJsonLayerId | null>(null);
	loadedPropertyType = $state<string | null>(null);
	currentMaxRate = $state<number>(0.05);
	currentDomain = $state<number[] | null>(null);
	selectedBasemap = $state<BasemapId>('cartodb_light');
	colorScale = $state<((value: number) => string) | null>(null);
	currentLayerRequestId = $state<number>(0);
}
export const mapState = new MapState();

// NOTE: Actually West Englewood, Chicago
const chicagoCoords: [number, number] = [41.78, -87.75];
const initialZoom = 11;

// TODO: Update to Chicago colors
const defaultStyle = {
	color: '#666',
	weight: 1,
	opacity: 0.8,
	fillOpacity: 0.8,
	fillColor: '#ccc'
};

const hoverStyle = {
	color: '#333',
	fillOpacity: 0.1
};

const selectedStyle = {
	weight: 2,
	fillColor: '#2e8540',
	fillOpacity: 0.8
};

const sequentialColorRange = ['#fff1d2', '#fad980', '#ffae00ff'] as const;
const divergingColorRange = ['#2166ac', '#ffffbf', '#b2182b'] as const;

const GEOJSON_PROPERTY_KEYS = {
	zips: { id: 'zip', name: 'zip' },
	wards: { id: 'ward', name: 'ward' },
	// townships: { id: 'pri_neigh', name: 'pri_neigh' }, // TOWNSHIP-NOTE: Removing Neighborhoods / Townships for now
	tracts: { id: 'geoid10', name: 'namelsad10' }
};

export const geoJsonLayers = {
	zips: {
		name: 'ZIP Codes',
		url: '/geojson/zip_codes.geojson',
		level: 'zip',
		keyMap: GEOJSON_PROPERTY_KEYS.zips
	},
	wards: {
		name: 'Wards',
		url: '/geojson/wards.geojson',
		level: 'ward',
		keyMap: GEOJSON_PROPERTY_KEYS.wards
	},
	// TOWNSHIP-NOTE: Removing Neighborhoods / Townships for now
	// townships: {
	// 	name: 'Townships',
	// 	url: '/geojson/townships.geojson',
	// 	level: 'township',
	// 	keyMap: GEOJSON_PROPERTY_KEYS.townships
	// },
	tracts: {
		name: 'Census Tracts 2020',
		url: '/geojson/census_tracts_2020.geojson',
		level: 'tract',
		keyMap: GEOJSON_PROPERTY_KEYS.tracts
	}
};
export type GeoJsonLayerId = keyof typeof geoJsonLayers | 'none';

type InsightFormat = 'percent' | 'currency' | 'count' | 'raw';

type DomainStrategy = 'sequential' | 'divergingZero';

type InsightConfig = {
	id: InsightId;
	label: string;
	format: InsightFormat;
	domainStrategy: DomainStrategy;
	availableFor: ('house' | 'condo')[];
	accessor: (p: GeoPrediction) => number | null;
};

export const insightsConfig: Record<InsightId, InsightConfig> = {
	predicted_flip_rate: {
		id: 'predicted_flip_rate',
		label: 'Predicted flip rate',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.predictedFlipRate ?? null)
	},
	observed_flip_rate: {
		id: 'observed_flip_rate',
		label: 'Observed flip rate',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.observedFlipRate ?? null)
	},
	flip_opportunity_gap: {
		id: 'flip_opportunity_gap',
		label: 'Flip opportunity gap',
		format: 'percent',
		domainStrategy: 'divergingZero',
		availableFor: ['house', 'condo'],
		accessor: (p) => {
			if (p.predictedFlipRate === undefined || p.observedFlipRate === undefined) {
				return null;
			}
			return p.predictedFlipRate - p.observedFlipRate;
		}
	},
	predicted_flip_volume: {
		id: 'predicted_flip_volume',
		label: 'Predicted flip count',
		format: 'count',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.predictedFlips ?? null)
	},
	median_sale_price: {
		id: 'median_sale_price',
		label: 'Median sale price',
		format: 'currency',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.medianSalePrice ?? null)
	},
	price_momentum: {
		id: 'price_momentum',
		label: 'Price momentum (HPI 1Q)',
		format: 'percent',
		domainStrategy: 'divergingZero',
		availableFor: ['house'],
		accessor: (p) => (p.medianHpi1qReturn ?? null)
	},
	total_sales: {
		id: 'total_sales',
		label: 'Total sales',
		format: 'count',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.totalSales ?? null)
	},
	turnover_speed: {
		id: 'turnover_speed',
		label: 'Turnover speed',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => {
			if (p.avgTimeSinceLastSale === undefined || p.avgTimeSinceLastSale <= 0) {
				return null;
			}
			return 1 / p.avgTimeSinceLastSale;
		}
	},
	reno_intensity: {
		id: 'reno_intensity',
		label: 'Renovation intensity',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => {
			if (!p.totalProperties || p.totalRenoPermits === undefined || p.totalProperties <= 0) {
				return null;
			}
			return p.totalRenoPermits / p.totalProperties;
		}
	},
	new_build_intensity: {
		id: 'new_build_intensity',
		label: 'New build intensity',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => {
			if (!p.totalProperties || p.totalNewBuildPermits === undefined || p.totalProperties <= 0) {
				return null;
			}
			return p.totalNewBuildPermits / p.totalProperties;
		}
	},
	overall_permit_intensity: {
		id: 'overall_permit_intensity',
		label: 'Overall permit intensity',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => {
			if (!p.totalProperties || p.totalProperties <= 0) {
				return null;
			}
			const plumbing = p.totalPlumbingPermits ?? 0;
			const electrical = p.totalElectricalPermits ?? 0;
			const reno = p.totalRenoPermits ?? 0;
			const newBuild = p.totalNewBuildPermits ?? 0;
			const demo = p.totalDemoPermits ?? 0;
			const architect = p.totalArchitectPermits ?? 0;
			const structural = p.totalStructuralPermits ?? 0;
			const total =
				plumbing + electrical + reno + newBuild + demo + architect + structural;
			if (total === 0) {
				return null;
			}
			return total / p.totalProperties;
		}
	},
	flood_risk: {
		id: 'flood_risk',
		label: 'Flood risk',
		format: 'percent',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.avgFloodRisk ?? null)
	},
	airport_noise: {
		id: 'airport_noise',
		label: 'Airport noise',
		format: 'raw',
		domainStrategy: 'sequential',
		availableFor: ['house', 'condo'],
		accessor: (p) => (p.avgAirportNoise ?? null)
	}
};

function getGeoKey(level: string, id: string | number | undefined | null): string {
	const geoId = String(id ?? '').replace(/\s+/g, '_');
	return `${level}_${geoId}`;
}

/**
 * Fetches prediction data from SQLite DB
 */
async function getPredictionData(
	level: GeoPrediction['geographicLevel'],
	propertyType: string
): Promise<Map<string, Map<number, GeoPrediction>>> {
	const cacheKey = `${level}::${propertyType}`;
	const cachedPredictionMap = predictionCache.get(cacheKey);
	const cachedMetrics = metricsCache.get(cacheKey);

	if (cachedPredictionMap && cachedMetrics) {
		appState.modelMetrics = cachedMetrics;
		return cachedPredictionMap;
	}

	const url = `/api/predictions?level=${level}&property_type=${propertyType}`;
	try {
		const res = await fetch(url);
		if (!res.ok) {
			throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
		}

		type ApiResponse = {
			geoData: GeoPrediction[];
			modelMetrics: Record<number, YearMetric>;
		};

		const { geoData, modelMetrics } = (await res.json()) as ApiResponse;

		appState.modelMetrics = modelMetrics;

		const predictionMap = new SvelteMap<string, Map<number, GeoPrediction>>();

		for (const pred of geoData) {
			const geoKey = getGeoKey(level, pred.geoId);
			if (!predictionMap.has(geoKey)) {
				predictionMap.set(geoKey, new Map<number, GeoPrediction>());
			}
			predictionMap.get(geoKey)!.set(pred.year, pred);
		}

		predictionCache.set(cacheKey, predictionMap);
		metricsCache.set(cacheKey, modelMetrics);
		return predictionMap;
	} catch (error) {
		console.error('Error fetching prediction data:', error);
		return new SvelteMap<string, Map<number, GeoPrediction>>();
	}
}

// TODO: Update with our actual basemaps (probably only 2; illustrated & sat)
export const basemaps = {
	osm: {
		name: 'OpenStreetMap',
		url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
		options: {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		}
	},
	cartodb_light: {
		name: 'CartoDB Light',
		url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
		options: {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
		}
	},
	cartodb_dark: {
		name: 'CartoDB Dark',
		url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
		options: {
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
		}
	},
	satellite: {
		name: 'Esri Satellite',
		url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
		options: {
			attribution:
				'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
		}
	}
};
export type BasemapId = keyof typeof basemaps;

export const initializeMap = async (mapElement: HTMLDivElement) => {
	// Ignore if a server (not a browser), or if already initialized
	if (typeof window === 'undefined' || mapState.mapStore) {
		return;
	}

	try {
		// Import Lealet (dynamically only on a browser/client; see above)
		const L = await import('leaflet');
		mapState.leafletStore = L;

		// Create map instance
		const map = L.map(mapElement).setView(chicagoCoords, initialZoom);

		mapState.mapStore = map;
		setBasemap(mapState.selectedBasemap);
	} catch (error) {
		console.error('Failed to load Leaflet map: ', error);
	}
};

export const setBasemap = (id: BasemapId) => {
	const map = mapState.mapStore;
	const L = mapState.leafletStore;
	const oldLayer = mapState.currentTileLayer;
	const basemap = basemaps[id];

	if (!map || !L || !basemap) {
		return;
	}

	if (oldLayer) {
		map.removeLayer(oldLayer);
	}

	const newLayer = L.tileLayer(basemap.url, basemap.options);
	newLayer.addTo(map);

	mapState.currentTileLayer = newLayer;
	mapState.selectedBasemap = id;
};

export const setGeoJsonLayer = async (id: GeoJsonLayerId, propertyType: string, year: number) => {
	const map = mapState.mapStore;
	const L = mapState.leafletStore;
	const requestId = ++mapState.currentLayerRequestId;

	if (id === 'none' || !map || !L || !year) {
		return;
	}

	const needsRefresh =
		!mapState.currentGeoJsonLayer ||
		id !== mapState.loadedLayerId ||
		propertyType !== mapState.loadedPropertyType;

	if (needsRefresh) {
		// Preserve selection info before clearing
		const preservedSelection = appState.selectedGeo
			? {
				geoId: appState.selectedGeo.geoId,
				geoName: appState.selectedGeo.geoName,
				geographicLevel: appState.selectedGeo.geographicLevel
			}
			: null;

		if (mapState.currentGeoJsonLayer) {
			map.removeLayer(mapState.currentGeoJsonLayer);
			mapState.currentGeoJsonLayer = null;
			mapState.selectedLayerGeoId = null;
		}

		if (id === ('none' as GeoJsonLayerId)) {
			appState.selectedLayerId = 'none';
			appState.selectedGeo = null;
			return;
		}

		mapState.isLoading = true;

		try {
			const layerConfig = geoJsonLayers[id as keyof typeof geoJsonLayers];
			const [geoJsonResponse, predictionMap] = await Promise.all([
				fetch(layerConfig.url),
				getPredictionData(layerConfig.level as GeoPrediction['geographicLevel'], propertyType)
			]);

			if (!geoJsonResponse.ok) {
				throw new Error(`Failed to fetch GeoJSON: ${layerConfig.url}`);
			}
			const geoJsonData = await geoJsonResponse.json();
			if (requestId !== mapState.currentLayerRequestId) {
				return;
			}

			mapState.predictionMapCache = predictionMap;
			mapState.loadedLayerId = id;
			mapState.loadedPropertyType = propertyType;

			const currentYearRates: number[] = [];
			for (const predictions of predictionMap.values()) {
				const p = predictions.get(year);
				if (p?.predictedFlipRate !== undefined) {
					currentYearRates.push(p.predictedFlipRate);
				}
			}
			if (currentYearRates.length > 0) {
				mapState.currentMaxRate = Math.max(...currentYearRates);
			} else {
				mapState.currentMaxRate = mapState.currentMaxRate || 0.05;
			}

			// Remove any existing listener (potential memory leak)
			map.off('click');
			map.on('click', () => {
				mapState.selectedLayerGeoId = null;
				appState.selectedGeo = null;
			});

			const newLayer = L.geoJSON(geoJsonData, {
				style: defaultStyle,
				onEachFeature: (feature, layer) => {
					attachFeatureEvents(feature, layer, layerConfig.keyMap, layerConfig.level);
				}
			}).addTo(map);

			mapState.currentGeoJsonLayer = newLayer;

			// Restore selection if we had one
			if (preservedSelection) {
				const restoredPrediction = predictionMap.get(preservedSelection.geoId)?.get(year);
				const fullGeoId = getGeoKey(preservedSelection.geographicLevel, preservedSelection.geoId);
				if (restoredPrediction) {
					appState.selectedGeo = restoredPrediction;
					mapState.selectedLayerGeoId = fullGeoId;
				} else {
					// If no data, keep the basic info
					appState.selectedGeo = {
						geoId: preservedSelection.geoId,
						geoName: preservedSelection.geoName,
						geographicLevel: preservedSelection.geographicLevel,
						year: year,
						totalProperties: 0,
						totalSales: 0,
						observedFlips: 0,
						predictedFlips: 0,
						predictedFlipRate: 0,
						observedFlipRate: 0
					};
				}
			}

			updateLayer(year);
		} catch (error) {
			console.error('Error loading GeoJSON layer: ', error);
		} finally {
			mapState.isLoading = false;
		}
	} else {
		updateLayer(year);
	}
};

export function refreshLayerHighlight(year?: number) {
	const targetYear = year ?? appState.selectedYear ?? 0;
	if (!targetYear) {
		return;
	}
	updateLayer(targetYear);
}

function updateLayer(year: number) {
	const layer = mapState.currentGeoJsonLayer;
	const predictionMap = mapState.predictionMapCache;

	if (!layer || !predictionMap) {
		return;
	}

	const insightId = appState.selectedInsightId;
	const insight = insightsConfig[insightId];

	if (!insight) {
		mapState.colorScale = null;
		mapState.currentDomain = null;
		return;
	}

	const values: number[] = [];
	for (const predictions of predictionMap.values()) {
		const p = predictions.get(year);
		if (!p) continue;
		const v = insight.accessor(p);
		if (v !== null && !Number.isNaN(v)) {
			values.push(v);
		}
	}

	if (values.length === 0) {
		mapState.currentDomain = null;
		mapState.colorScale = null;
		return;
	}

	let domain: number[];

	if (insight.domainStrategy === 'divergingZero') {
		const maxAbs = Math.max(...values.map((v) => Math.abs(v)));
		if (!maxAbs || !Number.isFinite(maxAbs)) {
			mapState.currentDomain = null;
			mapState.colorScale = null;
			return;
		}
		domain = [-maxAbs, 0, maxAbs];
	} else {
		const min = Math.min(...values);
		const max = Math.max(...values);
		if (min === max) {
			const epsilon = Math.abs(min) || 1;
			domain = [min - epsilon * 0.5, min, min + epsilon * 0.5];
		} else {
			const mid = (min + max) / 2;
			domain = [min, mid, max];
		}
	}

	mapState.currentDomain = domain;

	const colorScale =
		insight.domainStrategy === 'divergingZero'
			? scaleLinear<string>().domain(domain).range(divergingColorRange)
			: scaleLinear<string>().domain(domain).range(sequentialColorRange);

	mapState.colorScale = colorScale;

	// Store the selected layer's geoId to maintain selection
	const selectedGeoId = appState.selectedGeo
		? getGeoKey(appState.selectedGeo.geographicLevel, appState.selectedGeo.geoId)
		: null;

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let selectedLayer: any | null = null;
	let predictionForSelection: GeoPrediction | undefined;

	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	layer.eachLayer((leafletLayer: any) => {
		const feature = leafletLayer.feature;
		const layerConfig = geoJsonLayers[appState.selectedLayerId as keyof typeof geoJsonLayers];
		if (!layerConfig) return;

		const rawGeoId = feature.properties?.[layerConfig.keyMap.id];
		const fullGeoId = getGeoKey(layerConfig.level, rawGeoId);
		const prediction = predictionMap.get(fullGeoId)?.get(year);
		const isSelected = selectedGeoId === fullGeoId;

		if (isSelected) {
			leafletLayer.setStyle(selectedStyle);
			selectedLayer = leafletLayer;
			predictionForSelection = prediction;
		} else {
			const value = prediction ? insight.accessor(prediction) : null;
			const color =
				value !== null && mapState.colorScale ? mapState.colorScale(value) : '#ccc';

			leafletLayer.setStyle({
				...defaultStyle,
				fillColor: color
			});
		}

		const tooltipContent = generateTooltipHtml(
			feature.properties?.[layerConfig.keyMap.name],
			prediction
		);
		leafletLayer.setTooltipContent(tooltipContent);
	});

	if (selectedLayer) {
		selectedLayer.bringToFront();

		if (predictionForSelection) {
			appState.selectedGeo = predictionForSelection;
		} else {
			appState.selectedGeo = {
				...appState.selectedGeo!,
				year: year,
				predictedFlips: 0,
				predictedFlipRate: 0
			};
		}
	}
}

function generateTooltipHtml(geoName: string, prediction: GeoPrediction | undefined) {
	if (!prediction) return;

	const predFlips = prediction?.predictedFlips ?? 0;
	const observedFlips = prediction?.observedFlips ?? 0;
	const predRate = prediction?.predictedFlipRate ?? 0;
	const observedRate = prediction?.observedFlipRate ?? 0;
	const totalProps = prediction?.totalProperties ?? 0;
	const medianSale = prediction?.medianSalePrice ?? 0;
	const geoLevel = prediction.geographicLevel;
	let geoLabel = '';

	if (geoLevel === 'zip') {
		geoLabel = 'Zip Code';
	} else if (geoLevel === 'ward') {
		geoLabel = 'Ward';
	} else if (geoLevel === 'tract') {
		geoLabel = 'Census Tract';
	} else if (geoLevel === 'township') {
		geoLabel = 'Township';
	}

	return `
		<div class="min-w-[160px] overflow-hidden opacity-100">
			<div class="bg-gray-50 p-2 border-b border-gray-300 flex justify-between items-center text-gray-900 text-base">
				<span class="">${geoLabel}</span>
				<span class="font-bold">${geoName}</span>
			</div>
			<div class="p-2">
				<div class="flex justify-between items-center gap-x-2">
					<div class="flex-1 text-center text-red-500 bg-red-100 border border-red-200 rounded p-2">
						<span class="block text-xs">Predicted</span>
						<span class="block text-base font-bold">${formatComma(predFlips)}</span>
						<span class="block text-xs">${formatPercent(predRate)}</span>
					</div>
					<div class="flex-1 text-center text-blue-500 bg-blue-100 border border-blue-200 rounded p-2">
						<span class="block text-xs">Observed</span>
						<span class="block text-base font-bold">${formatComma(observedFlips)}</span>
						<span class="block text-xs">${formatPercent(observedRate)}</span>
				</div>
			</div>

			<div class="pt-2 border-t border-gray-100 text-xs">
				<div class="flex justify-between items-center text-gray-600">
					<span class="text-gray-400 mr-1">Median Sale:</span>
					<span>$${formatComma(medianSale)}</span>
				</div>
				<div class="flex justify-between items-center text-gray-600">
					<span class="text-gray-400 mr-1">Total Props:</span>
					<span>${formatComma(totalProps)}</span>
				</div>
			</div>
		</div>
	`;
}

function attachFeatureEvents(
	feature: GeoJSON.Feature,
	layer: Layer,
	keyMap: (typeof GEOJSON_PROPERTY_KEYS)[keyof typeof GEOJSON_PROPERTY_KEYS],
	level: GeoPrediction['geographicLevel']
) {
	const rawGeoId = feature?.properties?.[keyMap.id];
	const geoName = feature?.properties?.[keyMap.name];
	const fullGeoId = getGeoKey(level, rawGeoId);

	layer.bindTooltip('Loading...', {
		sticky: true,
		className: 'custom-leaflet-tooltip'
	});

	layer.on({
		mouseover: (e: LeafletEvent) => {
			if (fullGeoId !== mapState.selectedLayerGeoId) {
				e.target.setStyle(hoverStyle);
			}
			e.target.bringToFront();
		},
		mouseout: (e: LeafletEvent) => {
			const year = appState.selectedYear;

			if (fullGeoId == mapState.selectedLayerGeoId) {
				e.target.setStyle(selectedStyle);
			} else {
				const prediction = mapState.predictionMapCache?.get(fullGeoId)?.get(year!);
				const insightId = appState.selectedInsightId;
				const insight = insightsConfig[insightId];
				const value = prediction && insight ? insight.accessor(prediction) : null;
				const color =
					value !== null && mapState.colorScale ? mapState.colorScale(value) : '#ccc';
				e.target.setStyle({
					...defaultStyle,
					fillColor: color
				});
			}
		},
		click: (e: LeafletEvent) => {
			const L = mapState.leafletStore;
			const year = appState.selectedYear;
			const prediction = mapState.predictionMapCache.get(fullGeoId)?.get(year!);

			// Prevent map click from clearing selection
			L?.DomEvent.stopPropagation(e);

			mapState.selectedLayerGeoId = fullGeoId;

			if (prediction) {
				appState.selectedGeo = prediction;
			} else {
				appState.selectedGeo = {
					geoId: String(rawGeoId),
					geoName: String(geoName),
					geographicLevel: level,
					year: year!,
					totalProperties: 0,
					totalSales: 0,
					observedFlips: 0,
					predictedFlips: 0,
					predictedFlipRate: 0,
					observedFlipRate: 0
				};
			}

			updateLayer(year!);
			e.target.bringToFront();
		}
	});
}

export const clearGeoJsonLayer = () => {
	const map = mapState.mapStore;
	const oldLayer = mapState.currentGeoJsonLayer;

	if (map && oldLayer) {
		map.removeLayer(oldLayer);
		mapState.currentGeoJsonLayer = null;
	}

	// Reset loaded state
	mapState.loadedLayerId = 'none';
	mapState.loadedPropertyType = null;
	mapState.selectedLayerGeoId = null;
	mapState.currentMaxRate = 0.05;
	mapState.currentDomain = null;
	mapState.colorScale = null;
};

export const destroyMap = () => {
	const map = mapState.mapStore;
	if (map) {
		// Clean up Leaflet
		map.remove();
		// Reset the store
		mapState.mapStore = null;
		mapState.leafletStore = null;
		mapState.currentTileLayer = null;

		// Clear app state
		clearGeoJsonLayer();
	}
};
