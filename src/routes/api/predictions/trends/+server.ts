import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import Database from 'better-sqlite3';
import path from 'path';

export const GET: RequestHandler = async ({ url }) => {
	const geoId = url.searchParams.get('geo_id');
	const propertyType = url.searchParams.get('property_type');

	if (!geoId || !propertyType) {
		return json(
			{ error: 'Missing required parameters: geo_id, and/or property_type' },
			{ status: 400 }
		);
	}

	if (propertyType !== 'house' && propertyType !== 'condo') {
		return json({ error: 'Invalid property_type. Expected "house" or "condo".' }, { status: 400 });
	}

	try {
		const dbPath = path.resolve(`static/data/rf_${propertyType}_predictions.db`);
		const db = new Database(dbPath, { readonly: true });

		const dbGeoId = geoId.replace(/_/g, ' ');

		const stmt = db.prepare(`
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
			WHERE geo_id = ?
			ORDER BY year ASC
		`);

		const results = stmt.all(dbGeoId);
		db.close();

		return json(results);
	} catch (error) {
		console.error('Database error:', error);
		return json({ error: 'Failed to fetch trend data' }, { status: 500 });
	}
};
