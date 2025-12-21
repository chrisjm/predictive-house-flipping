import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import ModelEvalPopover from './ModelEvalPopover.svelte';
import type { YearMetric } from '$lib/stores/appStore.svelte';

const sampleMetrics: YearMetric = {
	confusionMatrix: {
		tp: 42,
		tn: 64,
		fp: 8,
		fn: 6
	},
	evals: {
		accuracy: 0.85,
		balancedAccuracy: 0.82,
		precision: 0.84,
		sensitivity: 0.88,
		f1Score: 0.86
	}
};

async function openPopover() {
	const button = screen.getByTitle('View Model Performance');
	await userEvent.click(button);
}

describe('ModelEvalPopover', () => {
	it('displays confusion matrix and evaluation metrics when data is provided', async () => {
		render(ModelEvalPopover, { props: { metrics: sampleMetrics, year: 2022 } });

		await openPopover();

		expect(screen.getByText('Model Accuracy (2022)')).toBeInTheDocument();
		expect(screen.getByText('True Positive')).toBeInTheDocument();
		expect(screen.getByText('False Negative')).toBeInTheDocument();
		expect(screen.getByText(/Balanced Accuracy/i)).toBeInTheDocument();
		expect(screen.getByText(/Precision/i)).toBeInTheDocument();
		expect(screen.getByText(/Sensitivity/i)).toBeInTheDocument();
		expect(screen.getByText(/F1 Score/i)).toBeInTheDocument();
	});

	it('shows fallback text when metrics are unavailable', async () => {
		render(ModelEvalPopover, { props: { metrics: undefined, year: 2021 } });

		await openPopover();

		expect(screen.getByText('No metrics available for 2021')).toBeInTheDocument();
	});
});
