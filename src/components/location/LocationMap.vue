<script setup lang="ts">
import type { CircleMarker as LeafletCircleMarker, Map as LeafletMap } from 'leaflet';
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLocationData } from '@/composables/useLocationData';
import type { CityDemographics } from '@/models/Location';
import { useLocationStore } from '@/stores/location.store';

const { t } = useI18n();
const locationStore = useLocationStore();
const { ensureLoaded, getLocations, getCompetitorsNearby } = useLocationData();

const mapContainer = ref<HTMLDivElement>();
const isMapLoading = ref(true);

const GERMANY_CENTER: [number, number] = [51.1657, 10.4515];
const DEFAULT_ZOOM = 6;
const CITY_ZOOM = 10;
const COMPETITOR_RADIUS_KM = 50;

let L: typeof import('leaflet') | null = null;
let map: LeafletMap | null = null;
let mySpaMarkers: LeafletCircleMarker[] = [];
let competitorMarkers: LeafletCircleMarker[] = [];
let selectedCityMarker: LeafletCircleMarker | null = null;

function createMySpaMarker(lat: number, lng: number, popupText: string): LeafletCircleMarker {
  const leaflet = L as typeof import('leaflet');
  return leaflet
    .circleMarker([lat, lng], {
      radius: 8,
      fillColor: '#10b981',
      color: '#ffffff',
      weight: 2,
      fillOpacity: 0.9,
    })
    .bindPopup(popupText);
}

function createCompetitorMarker(lat: number, lng: number, popupText: string): LeafletCircleMarker {
  const leaflet = L as typeof import('leaflet');
  return leaflet
    .circleMarker([lat, lng], {
      radius: 6,
      fillColor: '#ef4444',
      color: '#ffffff',
      weight: 2,
      fillOpacity: 0.8,
    })
    .bindPopup(popupText);
}

function createCityMarker(lat: number, lng: number, popupText: string): LeafletCircleMarker {
  const leaflet = L as typeof import('leaflet');
  return leaflet
    .circleMarker([lat, lng], {
      radius: 10,
      fillColor: '#2563eb',
      color: '#ffffff',
      weight: 3,
      fillOpacity: 1,
    })
    .bindPopup(popupText);
}

function showMySpaLocations() {
  if (!L || !map) return;
  const locations = getLocations();
  for (const loc of locations) {
    const marker = createMySpaMarker(
      loc.lat,
      loc.lng,
      `<strong>${loc.name}</strong><br>${loc.city}`,
    );
    marker.addTo(map);
    mySpaMarkers.push(marker);
  }
}

function clearCityAndCompetitorMarkers() {
  for (const m of competitorMarkers) m.remove();
  if (selectedCityMarker) selectedCityMarker.remove();
  competitorMarkers = [];
  selectedCityMarker = null;
}

function showCityDetails(city: CityDemographics) {
  if (!L || !map) return;

  selectedCityMarker = createCityMarker(city.lat, city.lng, `<strong>${city.name}</strong>`);
  selectedCityMarker.addTo(map);

  map.setView([city.lat, city.lng], CITY_ZOOM);

  const competitors = getCompetitorsNearby(city.lat, city.lng, COMPETITOR_RADIUS_KM);
  for (const comp of competitors) {
    const marker = createCompetitorMarker(
      comp.lat,
      comp.lng,
      `<strong>${comp.name}</strong><br>${comp.city}`,
    );
    marker.addTo(map);
    competitorMarkers.push(marker);
  }
}

watch(
  () => locationStore.selectedCity,
  (city) => {
    if (!map || !L) return;

    clearCityAndCompetitorMarkers();

    if (city) {
      showCityDetails(city);
    } else {
      map.setView(GERMANY_CENTER, DEFAULT_ZOOM);
    }
  },
);

onMounted(async () => {
  if (typeof window === 'undefined') return;

  L = await import('leaflet');
  await import('leaflet/dist/leaflet.css');

  await nextTick();
  if (!mapContainer.value) return;

  map = L.map(mapContainer.value).setView(GERMANY_CENTER, DEFAULT_ZOOM);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 18,
  }).addTo(map);

  isMapLoading.value = false;

  await ensureLoaded();
  showMySpaLocations();

  if (locationStore.selectedCity) {
    showCityDetails(locationStore.selectedCity);
  }

  setTimeout(() => map?.invalidateSize(), 100);
});

onBeforeUnmount(() => {
  if (map) {
    map.remove();
    map = null;
  }
  mySpaMarkers = [];
  competitorMarkers = [];
  selectedCityMarker = null;
});
</script>

<template>
  <div class="relative z-10 h-full min-h-[400px] w-full overflow-hidden rounded-xl">
    <div
      v-if="isMapLoading"
      class="flex h-full min-h-[400px] w-full items-center justify-center bg-myspa-surface"
    >
      <div class="flex flex-col items-center gap-3">
        <div class="h-8 w-8 animate-spin rounded-full border-2 border-myspa-blue border-t-transparent" />
        <span class="text-sm text-gray-500">{{ t('location.loadingMap') }}</span>
      </div>
    </div>
    <div ref="mapContainer" class="h-full min-h-[400px] w-full" />
  </div>
</template>
