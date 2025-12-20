import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Snippet } from 'svelte';

import Sidebar from './Sidebar.svelte';
import CollapsibleSection from './CollapsibleSection.svelte';
import { appState, resetAppStateForTests } from '$lib/stores/appStore.svelte';

describe('CollapsibleSection', () => {
  let originalAnimate: typeof Element.prototype.animate;

  beforeEach(() => {
    resetAppStateForTests();
    appState.selectedYear = 2022;
    originalAnimate = Element.prototype.animate;
    Element.prototype.animate = vi.fn(
      () =>
        ({
          cancel: vi.fn(),
          finish: vi.fn(),
          play: vi.fn(),
          pause: vi.fn()
        }) as unknown as Animation
    );
  });

  afterEach(() => {
    Element.prototype.animate = originalAnimate;
    vi.restoreAllMocks();
  });

  it('renders toggle and updates aria-checked state', async () => {
    const user = userEvent.setup();
    render(CollapsibleSection, {
      props: {
        title: 'Test Section',
        startOpen: true,
        showYear: true,
        children: (() => '') as unknown as Snippet
      }
    });

    const toggle = screen.getByRole('switch', { name: 'Toggle Test Section' });
    expect(toggle).toHaveAttribute('aria-checked', 'true');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
  });
});

describe('Sidebar', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    resetAppStateForTests();
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => []
    });
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows call-to-action when no geo is selected', () => {
    render(Sidebar);
    expect(screen.getByText(/Click a shape on the map/i)).toBeInTheDocument();
  });

  it('renders selected geo panels when geo is present', () => {
    appState.selectedGeo = {
      geoId: '123',
      geoName: 'Ward 123',
      geographicLevel: 'ward',
      predictedFlipRate: 0.2,
      observedFlipRate: 0.1,
      predictedFlips: 20,
      observedFlips: 10,
      year: 2022,
      totalProperties: 100,
      totalSales: 50
    } as any;

    render(Sidebar);

    expect(screen.getByText(/Ward 123/)).toBeInTheDocument();
    expect(screen.getAllByText(/Predicted Flip Rate/i).length).toBeGreaterThan(0);
  });
});
