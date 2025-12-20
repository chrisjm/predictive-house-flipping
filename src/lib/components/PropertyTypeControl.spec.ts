import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import PropertyTypeControl from './PropertyTypeControl.svelte';
import { appState } from '$lib/stores/appStore.svelte';

describe('PropertyTypeControl', () => {
  it('renders property type options', () => {
    render(PropertyTypeControl);

    const select = screen.getByRole('combobox', { name: /property type/i });
    const options = Array.from(select.querySelectorAll('option')).map((o) => o.textContent);
    expect(options).toEqual(expect.arrayContaining(['House', 'Condominium']));
  });

  it('updates app state when selection changes', async () => {
    render(PropertyTypeControl);
    const user = userEvent.setup();
    const select = screen.getByRole('combobox', { name: /property type/i });

    await user.selectOptions(select, 'condo');
    expect(appState.selectedPropertyType).toBe('condo');
  });
});
