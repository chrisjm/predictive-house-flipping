import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { GET as getPredictions } from '../../../../src/routes/api/predictions/+server';
import { GET as getTrends } from '../../../../src/routes/api/predictions/trends/+server';

const dbMocks = vi.hoisted(() => {
	const prepare = vi.fn();
	const close = vi.fn();
	const DatabaseMock = vi.fn(function DatabaseMockCtor() {
		return { prepare, close };
	});
	return { prepare, close, DatabaseMock };
});

const pathMocks = vi.hoisted(() => ({
	resolve: vi.fn((p: string) => `resolved:${p}`)
}));

vi.mock('better-sqlite3', () => ({ default: dbMocks.DatabaseMock }));

vi.mock('path', async (importOriginal) => {
	const actual = (await importOriginal()) as typeof import('path');
	return {
		...actual,
		default: { ...actual, resolve: pathMocks.resolve },
		resolve: pathMocks.resolve
	};
});

type Statement = { all: ReturnType<typeof vi.fn> };
type PredictionsEvent = Parameters<typeof getPredictions>[0];
type TrendsEvent = Parameters<typeof getTrends>[0];

const mockPredictionsEvent = (url: string): PredictionsEvent =>
	({
		url: new URL(url)
	}) as PredictionsEvent;

const mockTrendsEvent = (url: string): TrendsEvent =>
	({
		url: new URL(url)
	}) as TrendsEvent;

describe('api/predictions GET', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		dbMocks.prepare.mockReset();
		dbMocks.close.mockReset();
		dbMocks.DatabaseMock.mockReset();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('returns 400 when required params missing', async () => {
		const response = await getPredictions(mockPredictionsEvent('http://test/path'));
		expect(response.status).toBe(400);
		const body = await response.json();
		expect(body.error).toMatch(/Missing required parameters/);
	});

	it('returns aggregated predictions data', async () => {
		const geoRows = [{ geoId: '1', geoName: 'A', year: 2024 }];
		const metricsRows = [{ year: 2024, tp: 1, tn: 2, fp: 3, fn: 4 }];

		const firstStmt: Statement = { all: vi.fn(() => geoRows) };
		const secondStmt: Statement = { all: vi.fn(() => metricsRows) };

		dbMocks.prepare.mockReturnValueOnce(firstStmt).mockReturnValueOnce(secondStmt);

		const response = await getPredictions(
			mockPredictionsEvent('http://test/path?level=wards&property_type=house')
		);

		expect(dbMocks.DatabaseMock).toHaveBeenCalledWith(
			'resolved:static/data/rf_house_predictions.db',
			{
				readonly: true
			}
		);
		expect(firstStmt.all).toHaveBeenCalledWith('wards');
		expect(secondStmt.all).toHaveBeenCalledWith('wards');

		const result = await response.json();
		expect(result.geoData).toEqual(geoRows);
		expect(result.modelMetrics['2024']).toEqual({
			confusionMatrix: { tp: 1, tn: 2, fp: 3, fn: 4 },
			evals: {
				accuracy: (1 + 2) / (1 + 2 + 3 + 4),
				balancedAccuracy: (1 / (1 + 4) + 2 / (2 + 3)) / 2,
				precision: 1 / (1 + 3),
				sensitivity: 1 / (1 + 4),
				f1Score: (2 * ((1 / (1 + 3)) * (1 / (1 + 4)))) / (1 / (1 + 3) + 1 / (1 + 4))
			}
		});
	});

	it('returns 500 on database error', async () => {
		dbMocks.DatabaseMock.mockImplementationOnce(function DatabaseMockErrorCtor() {
			throw new Error('boom');
		});
		const response = await getPredictions({
			url: new URL('http://test/path?level=wards&property_type=house')
		} as any);
		expect(response.status).toBe(500);
	});
});

describe('api/predictions/trends GET', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('validates property type', async () => {
		const response = await getTrends(
			mockTrendsEvent('http://test/path?geo_id=1&property_type=townhome')
		);
		expect(response.status).toBe(400);
		const body = await response.json();
		expect(body.error).toMatch(/Invalid property_type/);
	});

	it('returns geo trend data', async () => {
		const rows = [{ geoId: '1', year: 2024, totalSales: 10 }];
		const stmt: Statement = { all: vi.fn(() => rows) };
		dbMocks.prepare.mockReturnValueOnce(stmt);

		const response = await getTrends(
			mockTrendsEvent('http://test/path?geo_id=ward_1&property_type=condo')
		);

		expect(dbMocks.DatabaseMock).toHaveBeenCalledWith(
			'resolved:static/data/rf_condo_predictions.db',
			{
				readonly: true
			}
		);
		expect(stmt.all).toHaveBeenCalledWith('ward 1');

		const body = await response.json();
		expect(body).toEqual(rows);
	});
});
