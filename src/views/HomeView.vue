<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import LocationCard from '@/components/location/LocationCard.vue';
import LocationMap from '@/components/location/LocationMap.vue';
import LocationSearch from '@/components/location/LocationSearch.vue';
import { useLocationStore } from '@/stores/location.store';

const { t } = useI18n();
const locationStore = useLocationStore();

const hasSelectedCity = computed(() => locationStore.selectedCity !== null);

const applyUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_FRANCHISE_APPLY_URL;
  return `${baseUrl}?utm_source=roi-calculator&utm_medium=web&utm_campaign=franchise`;
});
</script>

<template>
  <div class="min-h-screen bg-myspa-bg">
    <section class="mx-4 mt-4 rounded-2xl bg-gradient-to-br from-myspa-navy via-myspa-navy to-[#0f1a4a] px-4 pb-16 pt-20 text-white sm:mx-8">
      <div class="mx-auto max-w-3xl text-center">
        <h1 class="mb-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          {{ t('home.heroTitle') }}
        </h1>
        <p class="mx-auto mb-8 max-w-xl text-lg text-white/70">
          {{ t('home.heroSubtitle') }}
        </p>

        <div class="mx-auto max-w-lg">
          <LocationSearch />
        </div>

        <a
          :href="applyUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-8 inline-flex items-center gap-2 rounded-lg bg-myspa-blue px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-myspa-blue/90 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-myspa-blue/50"
        >
          {{ t('home.applyCta') }}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </section>

    <section v-if="hasSelectedCity" class="px-4 py-12">
      <div class="mx-auto max-w-7xl">
        <div class="flex flex-col gap-6 lg:flex-row">
          <div class="min-h-[500px] lg:w-2/3">
            <LocationMap />
          </div>
          <div class="lg:w-1/3">
            <LocationCard />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
