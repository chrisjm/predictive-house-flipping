import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import Database from 'better-sqlite3';
import path from 'path';
import { rollup } from 'd3-array';

type MetricRow = {
	year: number;
	tp: number;
	tn: number;
	fp: number;
	fn: number;
};

export const GET: RequestHandler = async ({ url }) => {
	const level = url.searchParams.get('level');
	const propertyType = url.searchParams.get('property_type');

	if (!level || !propertyType) {
		return json(
			{ error: 'Missing required parameters: level, and/or property_type' },
			{ status: 400 }
		);
	}

	try {
		const dbPath = path.resolve(`static/data/rf_${propertyType}_predictions.db`);
		const db = new Database(dbPath, { readonly: true });

		const geoQuery = db.prepare(`
			SELECT
				year,
				geo_id as geoId,
				geo_name as geoName,
				geographic_level as geographicLevel,

				total_properties as totalProperties,
				total_sales as totalSales,
				observed_flips as observedFlips,
				predicted_flips as predictedFlips,
				predicted_flip_rate as predictedFlipRate,
				CAST(observed_flips AS REAL) / total_sales as observedFlipRate,

				median_sale_price as medianSalePrice,
				avg_time_since_last_sale_days as avgTimeSinceLastSale,
				median_year_built as medianYearBuilt,
				avg_walkability_score as avgWalkabilityScore,
				avg_permit_fee as avgPermitFee,

				${
					propertyType === 'house'
						? [
								'avg_building_sqft as avgBuildingSqft',
								'avg_num_bedrooms as avgNumBedrooms',
								'avg_num_baths as avgNumBaths',
								'pct_central_air as pctCentralAir',
								'pct_garage_attached as pctGarageAttached',
								'median_hpi_1q_return as medianHpi1qReturn'
							].join(',') + ','
						: ''
				}

				total_plumbing_permits as totalPlumbingPermits,
				total_electrical_permits as totalElectricalPermits,

				total_reno_permits as totalRenoPermits,
				total_new_build_permits as totalNewBuildPermits,
				total_demo_permits as totalDemoPermits,
				total_architect_permits as totalArchitectPermits,
				total_structural_permits as totalStructuralPermits,
				avg_airport_noise as avgAirportNoise,
				avg_flood_risk as avgFloodRisk

			FROM predictions
			WHERE geographic_level = ?
			ORDER BY geo_id
		`);

		const geoResults = geoQuery.all(level);

		const metricQuery = db.prepare(`
			SELECT
				year,
				SUM(tp) as tp,
				SUM(tn) as tn,
				SUM(fp) as fp,
				SUM(fn) as fn
			FROM predictions
			WHERE geographic_level = ?
			GROUP BY year
		`);

		const metricResults = metricQuery.all(level) as MetricRow[];

		db.close();

		const metricsRollup = rollup(
			metricResults,
			(v: MetricRow[]) => {
				const row = v[0];

				const tp = row.tp || 0;
				const tn = row.tn || 0;
				const fp = row.fp || 0;
				const fn = row.fn || 0;
				const total = tp + tn + fp + fn;

				// Recall (Did we find all the flips that existed?)
				const sensitivity = tp + fn > 0 ? tp / (tp + fn) : 0;
				// How good are we at finding non-flips?
				const specificity = tn + fp > 0 ? tn / (tn + fp) : 0;
				// How good are we at positive predictions?
				const precision = tp + fp > 0 ? tp / (tp + fp) : 0;

				return {
					confusionMatrix: { tp, tn, fp, fn },
					evals: {
						accuracy: total > 0 ? (tp + tn) / total : 0,
						balancedAccuracy: (sensitivity + specificity) / 2,
						precision,
						sensitivity,
						f1Score:
							precision + sensitivity > 0
								? (2 * (precision * sensitivity)) / (precision + sensitivity)
								: 0
					}
				};
			},
			(d) => d.year
		);

		const metricsByYear = Object.fromEntries(metricsRollup);

		return json({
			geoData: geoResults,
			modelMetrics: metricsByYear
		});
	} catch (error) {
		console.error('Database error:', error);
		return json({ error: 'Failed to fetch predictions' }, { status: 500 });
	}
};
