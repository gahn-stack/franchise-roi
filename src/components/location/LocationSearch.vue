<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useLocationData } from '@/composables/useLocationData';
import type { CityDemographics } from '@/models/Location';
import { useLocationStore } from '@/stores/location.store';

const { t } = useI18n();
const locationStore = useLocationStore();
const { searchResults, searchDebounced, clearSearch } = useLocationData();

const query = ref('');
const isDropdownOpen = ref(false);
const highlightedIndex = ref(-1);
const inputRef = ref<HTMLInputElement>();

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

function selectCity(city: CityDemographics) {
  locationStore.selectCity(city);
  query.value = city.name;
  isDropdownOpen.value = false;
  highlightedIndex.value = -1;
}

function clearSelection() {
  locationStore.clearSelection();
  query.value = '';
  clearSearch();
  isDropdownOpen.value = false;
  highlightedIndex.value = -1;
  inputRef.value?.focus();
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
      selectCity(searchResults.value[highlightedIndex.value]);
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

function formatPopulation(pop: number): string {
  return new Intl.NumberFormat('de-DE').format(pop);
}

onBeforeUnmount(() => {
  clearSearch();
});
</script>

<template>
  <div class="relative w-full">
    <div class="relative">
      <input
        ref="inputRef"
        v-model="query"
        type="text"
        :placeholder="t('location.searchPlaceholder')"
        :aria-label="t('location.searchPlaceholder')"
        aria-autocomplete="list"
        :aria-expanded="isDropdownOpen"
        aria-haspopup="listbox"
        role="combobox"
        class="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 pr-10 text-gray-900 shadow-sm transition-colors placeholder:text-gray-400 focus:border-myspa-blue focus:outline-none focus:ring-2 focus:ring-myspa-blue/20"
        @input="onInput"
        @keydown="onKeydown"
        @focus="onFocus"
        @blur="onBlur"
      />
      <button
        v-if="locationStore.selectedCity"
        type="button"
        :aria-label="t('location.clearSearch')"
        class="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
        @click="clearSelection"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fill-rule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clip-rule="evenodd"
          />
        </svg>
      </button>
      <svg
        v-else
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
          index === highlightedIndex
            ? 'bg-myspa-blue/10 text-myspa-blue'
            : 'text-gray-700 hover:bg-gray-50',
        ]"
        @click="selectCity(city)"
        @mouseenter="highlightedIndex = index"
      >
        <div class="flex items-center gap-3">
          <span class="font-medium">{{ city.name }}</span>
          <span class="text-sm text-gray-400">{{ city.postalCode }}</span>
        </div>
        <span class="text-sm text-gray-500">
          {{ formatPopulation(city.population) }} {{ t('location.population') }}
        </span>
      </li>
    </ul>
  </div>
</template>
