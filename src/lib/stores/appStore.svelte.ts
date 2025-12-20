import { type GeoJsonLayerId } from './mapStore.svelte';

export interface PropertyType {
	name: string;
}

export const propertyTypes = {
	house: {
		name: 'House'
	},
	condo: {
		name: 'Condominium'
	}
};

export type InsightId =
	| 'predicted_flip_rate'
	| 'predicted_flip_volume'
	| 'observed_flip_rate'
	| 'observed_flip_volume'
	| 'total_sales'
	| 'median_sale_price';

export interface ConfusionMatrix {
	tp: number;
	tn: number;
	fp: number;
	fn: number;
}

export interface ModelEvalStats {
	accuracy: number;
	balancedAccuracy: number;
	precision: number;
	sensitivity: number;
	f1Score: number;
}

export interface YearMetric {
	confusionMatrix: ConfusionMatrix;
	evals: ModelEvalStats;
}

export interface GeoPrediction {
	year: number;
	geoId: string;
	geoName: string;
	geographicLevel: string;

	// Counts
	totalProperties: number;
	totalSales: number;
	observedFlips: number;
	predictedFlips: number;

	// Model Performance
	tp?: number;
	fp?: number;
	tn?: number;
	fn?: number;
	accuracy?: number;
	precision?: number;
	recall?: number;
	predictedFlipRate: number;
	observedFlipRate: number;

	// Aggregated Features (Characteristics)
	medianSalePrice?: number;
	avgTimeSinceLastSale?: number;
	avgBuildingSqft?: number;
	medianYearBuilt?: number;
	avgWalkabilityScore?: number;
	avgPermitFee?: number;
	avgNumBedrooms?: number;
	avgNumBaths?: number;

	// Aggregated Features (OHE)
	totalPlumbingPermits?: number;
	totalElectricalPermits?: number;
	pctCentralAir?: number;
	pctGarageAttached?: number;

	// Aggregated Features (Activity & Risk)
	totalRenoPermits?: number;
	totalNewBuildPermits?: number;
	totalDemoPermits?: number;
	totalArchitectPermits?: number;
	totalStructuralPermits?: number;
	avgAirportNoise?: number;
	avgFloodRisk?: number;
	medianHpi1qReturn?: number;
}

export interface GeoHoverInfo {
	geoName: string;
	predictedFlips?: number;
	predictedFlipRate?: number;
	medianSalePrice?: number;
}

class AppState {
	hoveredGeo = $state<GeoHoverInfo | null>(null);
	selectedGeo = $state<GeoPrediction | null>(null);
	selectedYear = $state<number>(2022);
	selectedLayerId = $state<GeoJsonLayerId>('wards');
	tooltipGeo = $state<GeoPrediction | null>(null);
	selectedPropertyType = $state<string>('house');
	selectedInsightId = $state<InsightId>('predicted_flip_rate');
	modelMetrics = $state<Record<number, YearMetric> | null>(null);
}

export const appState = new AppState();

export function resetAppStateForTests() {
	appState.hoveredGeo = null;
	appState.selectedGeo = null;
	appState.selectedYear = 2022;
	appState.selectedLayerId = 'wards';
	appState.tooltipGeo = null;
	appState.selectedPropertyType = 'house';
	appState.selectedInsightId = 'predicted_flip_rate';
	appState.modelMetrics = null;
}
