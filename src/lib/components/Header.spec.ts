import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Header from './Header.svelte';

describe('Header', () => {
	it('renders skyline banner', () => {
		const { container } = render(Header);

		const banner = container.querySelector('div');
		expect(banner).toBeInTheDocument();
		expect(banner).toHaveClass("bg-[url('/svg/skyline-v2.svg')]");
	});
});
