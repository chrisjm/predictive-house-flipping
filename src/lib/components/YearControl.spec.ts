import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import YearControl from './YearControl.svelte';
import { appState } from '$lib/stores/appStore.svelte';

describe('YearControl', () => {
  beforeEach(() => {
    appState.selectedYear = 2022;
  });

  it('renders select with 2022 by default', () => {
    render(YearControl);
    const select = screen.getByLabelText('Select year') as HTMLSelectElement;
    expect(select.value).toBe('2022');
  });

  it('decrements and increments year through buttons', async () => {
    render(YearControl);
    const user = userEvent.setup();

    const previousButton = screen.getByRole('button', { name: 'Previous Year' });
    const nextButton = screen.getByRole('button', { name: 'Next Year' });

    await user.click(previousButton);
    expect(appState.selectedYear).toBe(2021);

    await user.click(nextButton);
    expect(appState.selectedYear).toBe(2022);
  });

  it('updates store when selecting from dropdown', async () => {
    render(YearControl);
    const user = userEvent.setup();
    const select = screen.getByLabelText('Select year');

    await user.selectOptions(select, '2018');
    expect(appState.selectedYear).toBe(2018);
  });
});
