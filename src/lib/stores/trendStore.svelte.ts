import { SvelteMap } from 'svelte/reactivity';
import { appState, type GeoPrediction } from './appStore.svelte';

const trendsCache = new SvelteMap<string, Promise<GeoPrediction[]>>();

function getKey(geoId: string, propertyType: string) {
	return `${geoId}::${propertyType}`;
}

export async function fetchTrends(geoId: string): Promise<GeoPrediction[]> {
	const propertyType = appState.selectedPropertyType;
	const key = getKey(geoId, propertyType);

	let promise = trendsCache.get(key);
	if (!promise) {
		promise = (async () => {
			const res = await fetch(
				`/api/predictions/trends?geo_id=${geoId}&property_type=${propertyType}`
			);
			if (!res.ok) {
				throw new Error(`Failed to load trends for ${geoId}`);
			}
			return (await res.json()) as GeoPrediction[];
		})();

		trendsCache.set(key, promise);

		try {
			return await promise;
		} catch (error) {
			trendsCache.delete(key);
			throw error;
		}
	}

	return await promise;
}

export function clearTrendsCache() {
	trendsCache.clear();
}
