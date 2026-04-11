<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useLocationData } from '@/composables/useLocationData';
import { MarketFitValues } from '@/models/Location';
import { useLocationStore } from '@/stores/location.store';

const { t } = useI18n();
const router = useRouter();
const locationStore = useLocationStore();
const { getCompetitorsNearby, getNearestMySpa, getMarketFit } = useLocationData();

const COMPETITOR_RADIUS_KM = 30;

const city = computed(() => locationStore.selectedCity);

const competitorsNearby = computed(() => {
  if (!city.value) return 0;
  return getCompetitorsNearby(city.value.lat, city.value.lng, COMPETITOR_RADIUS_KM).length;
});

const nearestMySpa = computed(() => {
  if (!city.value) return null;
  return getNearestMySpa(city.value.lat, city.value.lng);
});

const marketFit = computed(() => {
  if (!city.value) return MarketFitValues.LOW;
  return getMarketFit(city.value, competitorsNearby.value);
});

const marketFitColor = computed(() => {
  switch (marketFit.value) {
    case MarketFitValues.HIGH:
      return 'bg-myspa-green text-white';
    case MarketFitValues.MEDIUM:
      return 'bg-myspa-amber text-white';
    case MarketFitValues.LOW:
      return 'bg-myspa-red text-white';
  }
});

const marketFitLabel = computed(() => {
  switch (marketFit.value) {
    case MarketFitValues.HIGH:
      return t('location.marketFitHigh');
    case MarketFitValues.MEDIUM:
      return t('location.marketFitMedium');
    case MarketFitValues.LOW:
      return t('location.marketFitLow');
  }
});

function formatNumber(value: number): string {
  return new Intl.NumberFormat('de-DE').format(value);
}

function formatDistance(km: number): string {
  return `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 }).format(km)} km`;
}

function startRoiCalculator() {
  router.push({ path: '/calculator', query: { city: city.value?.id } });
}
</script>

<template>
  <div
    v-if="city"
    class="flex flex-col gap-6 rounded-2xl bg-myspa-surface p-6 shadow-lg"
  >
    <div class="flex items-start justify-between">
      <div>
        <h2 class="text-xl font-bold text-gray-900">{{ city.name }}</h2>
        <p class="text-sm text-gray-500">{{ city.postalCode }} · {{ city.bundesland }}</p>
      </div>
      <span
        :class="[
          'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide',
          marketFitColor,
        ]"
      >
        {{ marketFitLabel }}
      </span>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div class="rounded-lg bg-myspa-bg p-3">
        <dt class="text-xs font-medium text-gray-500">{{ t('location.population') }}</dt>
        <dd class="mt-1 text-lg font-semibold text-gray-900">{{ formatNumber(city.population) }}</dd>
      </div>
      <div class="rounded-lg bg-myspa-bg p-3">
        <dt class="text-xs font-medium text-gray-500">{{ t('location.populationDensity') }}</dt>
        <dd class="mt-1 text-lg font-semibold text-gray-900">{{ formatNumber(city.populationDensity) }}</dd>
      </div>
      <div class="rounded-lg bg-myspa-bg p-3">
        <dt class="text-xs font-medium text-gray-500">{{ t('location.avgIncome') }}</dt>
        <dd class="mt-1 text-lg font-semibold text-gray-900">{{ formatNumber(city.disposableIncome) }} €</dd>
      </div>
      <div class="rounded-lg bg-myspa-bg p-3">
        <dt class="text-xs font-medium text-gray-500">{{ t('location.bundesland') }}</dt>
        <dd class="mt-1 text-sm font-semibold text-gray-900">{{ city.bundesland }}</dd>
      </div>
    </div>

    <div class="space-y-3 border-t border-gray-100 pt-4">
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm text-gray-600">{{ t('location.competitorsNearby') }}</span>
        <span class="shrink-0 text-right text-sm font-semibold text-gray-900">
          {{ competitorsNearby }} ({{ t('location.withinRadius', { radius: COMPETITOR_RADIUS_KM }) }})
        </span>
      </div>
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm text-gray-600">{{ t('location.nearestMySpa') }}</span>
        <span class="shrink-0 text-right text-sm font-semibold text-gray-900">
          {{ nearestMySpa ? formatDistance(nearestMySpa.distanceKm) : '—' }}
        </span>
      </div>
    </div>

    <div class="border-t border-gray-100 pt-4">
      <div class="mb-3 flex items-center justify-between">
        <span class="text-sm font-medium text-gray-700">{{ t('location.marketFit') }}</span>
        <span
          :class="[
            'inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide',
            marketFitColor,
          ]"
        >
          {{ marketFitLabel }}
        </span>
      </div>
    </div>

    <button
      type="button"
      class="w-full rounded-lg bg-myspa-navy px-6 py-3 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-myspa-blue focus:outline-none focus:ring-2 focus:ring-myspa-blue/50"
      @click="startRoiCalculator"
    >
      {{ t('location.roiButton') }}
    </button>
  </div>
</template>
