import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Layout from './+layout.svelte';

describe('Root layout', () => {
	it('injects favicon link into head', () => {
		render(Layout);

		const link = document.head.querySelector('link[rel="icon"]');
		expect(link).toBeTruthy();
	});
});
