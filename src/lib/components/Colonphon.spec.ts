import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

import Colonphon from './Colonphon.svelte';

describe('Colonphon', () => {
  it('renders technology attribution links', () => {
    render(Colonphon);

    const expectedTech = ['SvelteKit', 'Leaflet', 'D3.js', 'LayerChart', 'Svelte-UX'];
    expectedTech.forEach((label) => {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    });
  });
});
