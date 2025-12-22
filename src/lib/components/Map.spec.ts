import { render, screen, waitFor } from '@testing-library/svelte';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('./Legend.svelte', () => ({
	default: () => '<div data-testid="legend">Legend</div>'
}));

import Map from './Map.svelte';
import * as mapStore from '$lib/stores/mapStore.svelte';

const { mapState } = mapStore;

const snapshotMapState = () => ({
	mapStore: mapState.mapStore,
	leafletStore: mapState.leafletStore,
	isLoading: mapState.isLoading,
	currentGeoJsonLayer: mapState.currentGeoJsonLayer
});

const restoreMapState = (snapshot: ReturnType<typeof snapshotMapState>) => {
	mapState.mapStore = snapshot.mapStore;
	mapState.leafletStore = snapshot.leafletStore;
	mapState.isLoading = snapshot.isLoading;
	mapState.currentGeoJsonLayer = snapshot.currentGeoJsonLayer;
};

describe('Map component', () => {
	let snapshot: ReturnType<typeof snapshotMapState>;

	beforeEach(() => {
		snapshot = snapshotMapState();
		mapState.mapStore = null;
		mapState.leafletStore = null;
		mapState.isLoading = false;
		mapState.currentGeoJsonLayer = null;
	});

	afterEach(() => {
		restoreMapState(snapshot);
		vi.restoreAllMocks();
	});

	it('shows loading overlay when mapState.isLoading is true', () => {
		mapState.isLoading = true;

		render(Map);

		expect(screen.getByLabelText('Loading map data')).toBeInTheDocument();
	});

	it('calls initializeMap on mount with map element', async () => {
		const initSpy = vi.spyOn(mapStore, 'initializeMap').mockImplementation(async () => {});

		render(Map);

		await waitFor(() => {
			expect(initSpy).toHaveBeenCalledTimes(1);
		});

		const element = initSpy.mock.calls[0][0];
		expect(element).toBeInstanceOf(HTMLDivElement);
	});

	it('destroys the map when unmounted', async () => {
		const initSpy = vi.spyOn(mapStore, 'initializeMap').mockImplementation(async () => {});
		const destroySpy = vi.spyOn(mapStore, 'destroyMap').mockImplementation(() => {});

		const { unmount } = render(Map);

		await waitFor(() => expect(initSpy).toHaveBeenCalled());

		unmount();
		expect(destroySpy).toHaveBeenCalled();
	});
});
