import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';

import CreditsPopup from './CreditsPopup.svelte';

const tooltipSnippet = createRawSnippet(() => ({
	render: () => '<span>Tooltip contents</span>'
}));

describe('CreditsPopup', () => {
	it('shows contributor name with relative wrapper by default', () => {
		render(CreditsPopup, {
			props: {
				name: 'Julie',
				children: tooltipSnippet
			}
		});

		const wrapper = screen.getByTestId('credits-popup-wrapper');
		expect(wrapper).toHaveClass('relative');
	});

	it('renders children content inside popover after click', async () => {
		render(CreditsPopup, {
			props: {
				name: 'Julie',
				children: tooltipSnippet
			}
		});

		await fireEvent.click(screen.getByText('Julie'));
		await waitFor(() => {
			expect(screen.getByText('Tooltip contents')).toBeInTheDocument();
		});
	});

	it('can disable relative positioning', () => {
		render(CreditsPopup, {
			props: {
				name: 'Alex',
				relative: false,
				children: tooltipSnippet
			}
		});

		const wrapper = screen.getByTestId('credits-popup-wrapper');
		expect(wrapper).not.toHaveClass('relative');
	});
});
