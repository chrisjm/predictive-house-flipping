import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import Footer from './Footer.svelte';

describe('Footer', () => {
	it('opens credits drawer when button clicked', async () => {
		const user = userEvent.setup();
		render(Footer);

		expect(screen.queryByText('Credits:')).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Credits' }));

		await waitFor(() => {
			expect(screen.getByText('Credits:')).toBeInTheDocument();
			expect(screen.getByText('Julie Cha')).toBeInTheDocument();
		});
	});

	it('closes drawer via overlay button and Escape key', async () => {
		const user = userEvent.setup();
		render(Footer);

		await user.click(screen.getByRole('button', { name: 'Credits' }));
		await waitFor(() => {
			expect(screen.getByText('Credits:')).toBeInTheDocument();
		});

		// Click the invisible overlay (aria-label provided)
		await user.click(screen.getByLabelText('Close credits'));
		await waitFor(() => {
			expect(screen.queryByText('Credits:')).not.toBeInTheDocument();
		});

		// Reopen and close via Escape
		await user.click(screen.getByRole('button', { name: 'Credits' }));
		await waitFor(() => {
			expect(screen.getByText('Credits:')).toBeInTheDocument();
		});

		window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
		await waitFor(() => {
			expect(screen.queryByText('Credits:')).not.toBeInTheDocument();
		});
	});
});
