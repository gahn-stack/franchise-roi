<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import BaseCard from '@/components/shared/BaseCard.vue';
import { useLocationData } from '@/composables/useLocationData';
import { calculateMarketScore } from '@/composables/useMarketScore';
import type { CityDemographics } from '@/models/Location';
import type { MarketScoreInput, MarketScoreResult } from '@/models/MarketScore';
import { formatNumber } from '@/utils/formatters';

const { t, locale } = useI18n();
const router = useRouter();
const { searchResults, searchDebounced, clearSearch, getCompetitorsNearby, getNearestMySpa } =
  useLocationData();

const COMPETITOR_RADIUS_KM = 30;

const comparedCities = ref<CityDemographics[]>([]);
const query = ref('');
const isDropdownOpen = ref(false);
const highlightedIndex = ref(-1);
const inputRef = ref<HTMLInputElement>();

const loc = computed(() => locale.value as 'de' | 'en');

const canAddMore = computed(() => comparedCities.value.length < 3);

const selectedIds = computed(() => new Set(comparedCities.value.map((c) => c.id)));

function onInput() {
  const value = query.value;
  if (value.length >= 2) {
    searchDebounced(value);
    isDropdownOpen.value = true;
    highlightedIndex.value = -1;
  } else {
    clearSearch();
    isDropdownOpen.value = false;
    highlightedIndex.value = -1;
  }
}

function addCity(city: CityDemographics) {
  if (comparedCities.value.length >= 3) return;
  if (selectedIds.value.has(city.id)) return;
  comparedCities.value = [...comparedCities.value, city];
  query.value = '';
  clearSearch();
  isDropdownOpen.value = false;
  highlightedIndex.value = -1;
}

function removeCity(index: number) {
  comparedCities.value = comparedCities.value.filter((_, i) => i !== index);
}

function getCompetitorCount(city: CityDemographics): number {
  return getCompetitorsNearby(city.lat, city.lng, COMPETITOR_RADIUS_KM).length;
}

function getNearestDistance(city: CityDemographics): number | null {
  const result = getNearestMySpa(city.lat, city.lng);
  return result ? result.distanceKm : null;
}

function getScoreForCity(city: CityDemographics): MarketScoreResult {
  const input: MarketScoreInput = {
    city,
    competitorsNearby: getCompetitorCount(city),
    nearestMySpaDistanceKm: getNearestDistance(city),
  };
  return calculateMarketScore(input);
}

const cityScores = computed(() =>
  comparedCities.value.map((city) => ({
    city,
    score: getScoreForCity(city),
    competitors: getCompetitorCount(city),
    nearestKm: getNearestDistance(city),
  })),
);

const highestScoreIndex = computed(() => {
  if (cityScores.value.length === 0) return -1;
  let maxIdx = 0;
  let maxScore = cityScores.value[0].score.totalScore;
  for (let i = 1; i < cityScores.value.length; i++) {
    if (cityScores.value[i].score.totalScore > maxScore) {
      maxScore = cityScores.value[i].score.totalScore;
      maxIdx = i;
    }
  }
  return maxIdx;
});

function scoreBarColor(score: number): string {
  if (score >= 70) return 'bg-myspa-green';
  if (score >= 40) return 'bg-myspa-amber';
  return 'bg-myspa-red';
}

function formatDistance(km: number): string {
  return `${new Intl.NumberFormat(loc.value === 'de' ? 'de-DE' : 'en-US', { maximumFractionDigits: 1 }).format(km)} km`;
}

function startRoiCalculator(cityId: string) {
  router.push({ path: '/calculator', query: { city: cityId } });
}

function onKeydown(event: KeyboardEvent) {
  if (!isDropdownOpen.value || searchResults.value.length === 0) return;

  if (event.key === 'ArrowDown') {
    event.preventDefault();
    highlightedIndex.value = Math.min(highlightedIndex.value + 1, searchResults.value.length - 1);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0);
  } else if (event.key === 'Enter') {
    event.preventDefault();
    if (highlightedIndex.value >= 0 && highlightedIndex.value < searchResults.value.length) {
      const city = searchResults.value[highlightedIndex.value];
      if (!selectedIds.value.has(city.id)) {
        addCity(city);
      }
    }
  } else if (event.key === 'Escape') {
    isDropdownOpen.value = false;
    highlightedIndex.value = -1;
  }
}

function onFocus() {
  if (searchResults.value.length > 0) {
    isDropdownOpen.value = true;
  }
}

function onBlur() {
  setTimeout(() => {
    isDropdownOpen.value = false;
    highlightedIndex.value = -1;
  }, 200);
}

onBeforeUnmount(() => {
  clearSearch();
});
</script>

<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="text-center">
      <h1 class="text-3xl font-bold text-myspa-navy">
        {{ t('comparison.title') }}
      </h1>
      <p class="mt-2 text-gray-500">
        {{ t('comparison.subtitle') }}
      </p>
    </div>

    <!-- City Selector -->
    <div class="mx-auto max-w-md">
      <div class="relative w-full">
        <div class="relative">
          <input
            ref="inputRef"
            v-model="query"
            type="text"
            :placeholder="canAddMore ? t('comparison.searchPlaceholder') : t('comparison.maxCitiesReached')"
            :disabled="!canAddMore"
            :aria-label="t('comparison.searchPlaceholder')"
            aria-autocomplete="list"
            :aria-expanded="isDropdownOpen"
            aria-haspopup="listbox"
            role="combobox"
            class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-gray-900 shadow-sm transition-colors placeholder:text-gray-400 focus:border-myspa-blue focus:outline-none focus:ring-2 focus:ring-myspa-blue/20 disabled:cursor-not-allowed disabled:opacity-50"
            @input="onInput"
            @keydown="onKeydown"
            @focus="onFocus"
            @blur="onBlur"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        <!-- Dropdown results -->
        <ul
          v-if="isDropdownOpen && searchResults.length > 0"
          role="listbox"
          class="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
        >
          <li
            v-for="(city, index) in searchResults"
            :key="city.id"
            role="option"
            :aria-selected="index === highlightedIndex"
            :class="[
              'flex cursor-pointer items-center justify-between px-4 py-3 transition-colors',
              selectedIds.has(city.id)
                ? 'cursor-not-allowed opacity-40'
                : index === highlightedIndex
                  ? 'bg-myspa-blue/10 text-myspa-blue'
                  : 'text-gray-700 hover:bg-gray-50',
            ]"
            @click="!selectedIds.has(city.id) && addCity(city)"
            @mouseenter="highlightedIndex = index"
          >
            <div class="flex items-center gap-3">
              <span class="font-medium">{{ city.name }}</span>
              <span class="text-sm text-gray-400">{{ city.postalCode }}</span>
            </div>
            <span v-if="selectedIds.has(city.id)" class="text-xs text-myspa-green">
              {{ t('comparison.alreadyAdded') }}
            </span>
            <span v-else class="text-sm text-gray-500">
              {{ formatNumber(city.population, loc) }} {{ t('location.population') }}
            </span>
          </li>
        </ul>
      </div>
      <p class="mt-2 text-center text-xs text-gray-400">
        {{ t('comparison.cityCount', { current: comparedCities.length, max: 3 }) }}
      </p>
    </div>

    <!-- Comparison Grid -->
    <div
      v-if="comparedCities.length > 0"
      class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      <BaseCard
        v-for="(entry, index) in cityScores"
        :key="entry.city.id"
        class="relative"
      >
        <!-- Winner Badge -->
        <div
          v-if="cityScores.length > 1 && index === highestScoreIndex"
          class="absolute -top-3 left-1/2 -translate-x-1/2"
        >
          <span
            class="inline-flex items-center gap-1 rounded-full bg-myspa-green px-3 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-3.5 w-3.5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {{ t('comparison.winner') }}
          </span>
        </div>

        <!-- Remove Button -->
        <button
          type="button"
          :aria-label="t('comparison.removeCity')"
          class="absolute right-3 top-3 rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          @click="removeCity(index)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fill-rule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clip-rule="evenodd"
            />
          </svg>
        </button>

        <!-- City Name -->
        <div class="mb-4 pr-6">
          <h3 class="text-lg font-bold text-gray-900">{{ entry.city.name }}</h3>
          <p class="text-sm text-gray-500">
            {{ entry.city.postalCode }} · {{ entry.city.bundesland }}
          </p>
        </div>

        <!-- Market Score Bar -->
        <div class="mb-5">
          <div class="mb-1.5 flex items-center justify-between">
            <span class="text-xs font-medium uppercase tracking-wide text-gray-500">
              {{ t('comparison.marketScore') }}
            </span>
            <span class="text-sm font-bold text-gray-900">
              {{ Math.round(entry.score.totalScore) }}/100
            </span>
          </div>
          <div class="h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              :class="[scoreBarColor(entry.score.totalScore), 'h-full rounded-full transition-all duration-500']"
              :style="{ width: `${Math.round(entry.score.totalScore)}%` }"
            />
          </div>
        </div>

        <!-- Metrics Grid -->
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-lg bg-myspa-bg p-2.5">
            <dt class="text-xs font-medium text-gray-500">
              {{ t('comparison.population') }}
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-gray-900">
              {{ formatNumber(entry.city.population, loc) }}
            </dd>
          </div>
          <div class="rounded-lg bg-myspa-bg p-2.5">
            <dt class="text-xs font-medium text-gray-500">
              {{ t('comparison.avgIncome') }}
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-gray-900">
              {{ formatNumber(entry.city.disposableIncome, loc) }} €
            </dd>
          </div>
          <div class="rounded-lg bg-myspa-bg p-2.5">
            <dt class="text-xs font-medium text-gray-500">
              {{ t('comparison.competitors') }}
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-gray-900">
              {{ entry.competitors }}
            </dd>
          </div>
          <div class="rounded-lg bg-myspa-bg p-2.5">
            <dt class="text-xs font-medium text-gray-500">
              {{ t('comparison.nearestMySpa') }}
            </dt>
            <dd class="mt-0.5 text-sm font-semibold text-gray-900">
              {{ entry.nearestKm !== null ? formatDistance(entry.nearestKm) : '—' }}
            </dd>
          </div>
        </div>

        <!-- CTA Button -->
        <div class="mt-5">
          <button
            type="button"
            class="w-full rounded-lg bg-myspa-navy px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-myspa-blue focus:outline-none focus:ring-2 focus:ring-myspa-blue/50"
            @click="startRoiCalculator(entry.city.id)"
          >
            {{ t('comparison.roiButton') }}
          </button>
        </div>
      </BaseCard>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="rounded-xl border-2 border-dashed border-gray-200 py-16 text-center"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="mx-auto h-12 w-12 text-gray-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
      <p class="mt-3 text-sm text-gray-500">
        {{ t('comparison.emptyState') }}
      </p>
    </div>
  </div>
</template>
