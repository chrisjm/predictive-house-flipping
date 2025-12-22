import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import { createRawSnippet } from 'svelte';

import Colonphon from './Colonphon.svelte';

describe('Colonphon', () => {
	it('renders technology attribution links', () => {
		render(Colonphon);

		const expectedTech = ['SvelteKit', 'Leaflet', 'D3.js', 'LayerChart', 'Svelte-UX'];
		expectedTech.forEach((label) => {
			expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
		});
	});

	it('renders optional children content', () => {
		const extraSnippet = createRawSnippet(() => ({
			render: () => '<span>Additional credits</span>'
		}));
		render(Colonphon, {
			props: {
				children: extraSnippet
			}
		});

		expect(screen.getByText(/Additional credits/)).toBeInTheDocument();
	});

	it('allows overriding and resetting the technology links', () => {
		const customLinks = [
			{ name: 'Tool A', href: 'https://example.com/a' },
			{ name: 'Tool B', href: 'https://example.com/b' }
		];

		render(Colonphon, {
			props: {
				links: customLinks
			}
		});

		customLinks.forEach(({ name, href }) => {
			const link = screen.getByRole('link', { name });
			expect(link).toHaveAttribute('href', href);
		});
		expect(screen.queryByRole('link', { name: 'SvelteKit' })).not.toBeInTheDocument();

		render(Colonphon, {
			props: {
				links: []
			}
		});
		expect(screen.getByRole('link', { name: 'SvelteKit' })).toBeInTheDocument();
	});
});
