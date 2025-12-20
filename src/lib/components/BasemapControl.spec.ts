import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import BasemapControl from './BasemapControl.svelte';
import * as mapStore from '$lib/stores/mapStore.svelte';

const { basemaps, mapState } = mapStore;

describe('BasemapControl', () => {
  beforeEach(() => {
    mapState.selectedBasemap = 'cartodb_light';
  });

  it('renders all basemap options and selects current value', () => {
    render(BasemapControl);

    const select = screen.getByLabelText('Select basemap') as HTMLSelectElement;
    expect(select.value).toBe('cartodb_light');

    Object.values(basemaps).forEach(({ name }) => {
      expect(screen.getByText(name)).toBeInTheDocument();
    });
  });

  it('invokes setBasemap when selection changes', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(mapStore, 'setBasemap');
    render(BasemapControl);

    const select = screen.getByLabelText('Select basemap');
    await user.selectOptions(select, 'osm');

    expect(spy).toHaveBeenCalledWith('osm');
  });
});
