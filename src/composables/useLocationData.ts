import { ref } from 'vue';
import type { CityDemographics, Competitor, MarketFit, MySpaLocation } from '@/models/Location';
import { MarketFitValues } from '@/models/Location';
import { filterByRadius, findNearest } from '@/utils/geo';

// Module-level singleton cache (shared across all component instances)
let cachedLocations: MySpaLocation[] = [];
let cachedDemographics: CityDemographics[] = [];
let cachedCompetitors: Competitor[] = [];
let isLoaded = false;
let loadPromise: Promise<void> | null = null;

async function fetchData(): Promise<void> {
  if (isLoaded) return;
  if (loadPromise) return loadPromise;

  loadPromise = Promise.all([
    fetch('/data/locations.json').then((r) => r.json()),
    fetch('/data/demographics.json').then((r) => r.json()),
    fetch('/data/competitors.json').then((r) => r.json()),
  ]).then(([locationsJson, demographicsJson, competitorsJson]) => {
    cachedLocations = locationsJson.locations;
    cachedDemographics = demographicsJson.cities;
    cachedCompetitors = competitorsJson.competitors;
    isLoaded = true;
  });

  return loadPromise;
}

export function useLocationData() {
  const searchResults = ref<CityDemographics[]>([]);
  const isLoading = ref(false);

  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  async function ensureLoaded(): Promise<void> {
    if (isLoaded) return;
    isLoading.value = true;
    await fetchData();
    isLoading.value = false;
  }

  function searchCities(query: string): CityDemographics[] {
    if (!query || query.length < 2 || !isLoaded) return [];
    const normalizedQuery = query.toLowerCase().trim();
    return cachedDemographics
      .filter(
        (city) =>
          city.name.toLowerCase().includes(normalizedQuery) ||
          city.postalCode.startsWith(normalizedQuery),
      )
      .slice(0, 10);
  }

  function searchDebounced(query: string): void {
    if (debounceTimer !== null) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchResults.value = searchCities(query);
    }, 300);
  }

  function clearSearch(): void {
    if (debounceTimer !== null) clearTimeout(debounceTimer);
    searchResults.value = [];
  }

  function getLocations(): MySpaLocation[] {
    return isLoaded ? cachedLocations : [];
  }

  function getCompetitorsNearby(lat: number, lng: number, radiusKm: number): Competitor[] {
    if (!isLoaded) return [];
    return filterByRadius({ lat, lng }, cachedCompetitors, radiusKm);
  }

  function getNearestMySpa(
    lat: number,
    lng: number,
  ): { location: MySpaLocation; distanceKm: number } | null {
    if (!isLoaded || cachedLocations.length === 0) return null;
    const nearest = findNearest({ lat, lng }, cachedLocations);
    if (!nearest) return null;
    return {
      location: nearest.point,
      distanceKm: nearest.distance,
    };
  }

  function getMarketFit(city: CityDemographics, competitorsNearby: number): MarketFit {
    if (competitorsNearby < 3 && city.population > 100000) return MarketFitValues.HIGH as MarketFit;
    if (competitorsNearby < 5 && city.population > 50000)
      return MarketFitValues.MEDIUM as MarketFit;
    return MarketFitValues.LOW as MarketFit;
  }

  function getDemographics(): CityDemographics[] {
    return isLoaded ? cachedDemographics : [];
  }

  // Auto-load data on first composable use
  ensureLoaded();

  return {
    searchResults,
    isLoading,
    searchCities,
    searchDebounced,
    clearSearch,
    ensureLoaded,
    getLocations,
    getCompetitorsNearby,
    getNearestMySpa,
    getMarketFit,
    getDemographics,
  };
}
