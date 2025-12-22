import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Header from './Header.svelte';

describe('Header', () => {
	it('renders the default skyline banner with base classes', () => {
		const { getByTestId } = render(Header);

		const banner = getByTestId('header-banner');
		expect(banner).toBeInTheDocument();
		expect(banner).toHaveClass("bg-[url('/svg/skyline-v2.svg')]");
		expect(banner).toHaveClass('bg-[auto_100%]');
		expect(banner).toHaveClass('md:h-24');
	});

	it('supports overriding the skyline class while keeping base styling', () => {
		const customClass = "bg-[url('/custom.svg')]";
		const { getByTestId } = render(Header, {
			props: {
				skylineClass: customClass
			}
		});

		const banner = getByTestId('header-banner');
		expect(banner).toHaveClass(customClass);
		expect(banner).toHaveClass('bg-[auto_100%]');
	});
});
