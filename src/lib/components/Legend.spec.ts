import { render, screen } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import Legend from './Legend.svelte';
import { appState } from '$lib/stores/appStore.svelte';
import { mapState } from '$lib/stores/mapStore.svelte';

type LegendStateSnapshot = {
  selectedLayerId: typeof appState.selectedLayerId;
  selectedYear: typeof appState.selectedYear;
  selectedInsightId: typeof appState.selectedInsightId;
  selectedPropertyType: typeof appState.selectedPropertyType;
  colorScale: typeof mapState.colorScale;
  currentDomain: typeof mapState.currentDomain;
};

const snapshotState = (): LegendStateSnapshot => ({
  selectedLayerId: appState.selectedLayerId,
  selectedYear: appState.selectedYear,
  selectedInsightId: appState.selectedInsightId,
  selectedPropertyType: appState.selectedPropertyType,
  colorScale: mapState.colorScale,
  currentDomain: mapState.currentDomain
});

const restoreState = (state: LegendStateSnapshot) => {
  appState.selectedLayerId = state.selectedLayerId;
  appState.selectedYear = state.selectedYear;
  appState.selectedInsightId = state.selectedInsightId;
  appState.selectedPropertyType = state.selectedPropertyType;
  mapState.colorScale = state.colorScale;
  mapState.currentDomain = state.currentDomain;
};

describe('Legend', () => {
  let initialState: LegendStateSnapshot;

  beforeEach(() => {
    initialState = snapshotState();
    appState.selectedLayerId = 'wards';
    appState.selectedYear = 2022;
    appState.selectedInsightId = 'predicted_flip_rate';
    appState.selectedPropertyType = 'house';
  });

  afterEach(() => {
    restoreState(initialState);
  });

  it('renders legend items when color scale and domain are available', () => {
    const colorScaleMock = vi.fn(() => '#123456');
    mapState.colorScale = colorScaleMock;
    mapState.currentDomain = [0.1, 0.25, 0.5];

    render(Legend);

    expect(screen.getByText('Predicted flip rate (2022)')).toBeInTheDocument();
    expect(screen.getByText('Wards | House')).toBeInTheDocument();
    expect(colorScaleMock).toHaveBeenCalledTimes(3);
    expect(colorScaleMock).toHaveBeenCalledWith(0.1);
    expect(colorScaleMock).toHaveBeenCalledWith(0.25);
    expect(colorScaleMock).toHaveBeenCalledWith(0.5);
    ['10%', '25%', '50%'].forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });

  it('does not render legend when domain is empty', () => {
    mapState.colorScale = () => '#000';
    mapState.currentDomain = [];

    render(Legend);

    expect(screen.queryByText('Wards | House')).not.toBeInTheDocument();
  });
});
