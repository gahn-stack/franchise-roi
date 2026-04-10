<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import SvgLogo from '@/components/shared/SvgLogo.vue';

const { locale, t } = useI18n();

const menuOpen = ref(false);

const applyUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_FRANCHISE_APPLY_URL;
  const params = new URLSearchParams({
    utm_source: 'roi-calculator',
    utm_medium: 'web',
    utm_campaign: 'franchise',
  });
  return `${baseUrl}?${params.toString()}`;
});

function setLocale(lang: string) {
  locale.value = lang;
}

function toggleMenu() {
  menuOpen.value = !menuOpen.value;
}

function closeMenu() {
  menuOpen.value = false;
}
</script>

<template>
  <header class="fixed top-0 right-0 left-0 z-50 h-16 bg-white shadow-sm">
    <div class="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
      <router-link to="/" class="flex items-center gap-3 no-underline">
        <div class="h-8 w-12">
          <SvgLogo />
        </div>
        <span class="text-lg font-bold leading-none text-myspa-navy sm:text-xl md:text-[28px]">Franchise ROI</span>
      </router-link>

      <!-- Desktop: inline buttons -->
      <div class="hidden items-center gap-3 sm:flex sm:gap-4">
        <div class="flex overflow-hidden rounded-md border border-gray-200">
          <button
            type="button"
            :class="[
              'px-2 py-1 text-xs font-medium transition-colors sm:px-3 sm:text-sm',
              locale === 'de'
                ? 'bg-myspa-navy text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50',
            ]"
            @click="setLocale('de')"
          >
            DE
          </button>
          <button
            type="button"
            :class="[
              'px-2 py-1 text-xs font-medium transition-colors sm:px-3 sm:text-sm',
              locale === 'en'
                ? 'bg-myspa-navy text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50',
            ]"
            @click="setLocale('en')"
          >
            EN
          </button>
        </div>

        <a
          :href="applyUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded-md bg-myspa-navy px-3 py-1.5 text-xs font-semibold text-white no-underline transition-colors hover:bg-myspa-navy/90 sm:px-5 sm:py-2 sm:text-sm"
        >
          {{ t('header.applyCta') }}
        </a>
      </div>

      <!-- Mobile: hamburger button -->
      <button
        type="button"
        class="flex h-10 w-10 items-center justify-center rounded-md text-myspa-navy transition-colors hover:bg-gray-100 sm:hidden"
        aria-label="Menu"
        @click="toggleMenu"
      >
        <svg v-if="!menuOpen" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </header>

  <!-- Mobile: slide-out sidebar -->
  <Teleport to="body">
    <div
      v-if="menuOpen"
      class="fixed inset-0 z-[60] bg-black/40 transition-opacity sm:hidden"
      @click="closeMenu"
    />
    <aside
      :class="[
        'fixed top-0 right-0 z-[70] h-full w-64 bg-white shadow-xl transition-transform duration-300 ease-in-out sm:hidden',
        menuOpen ? 'translate-x-0' : 'translate-x-full',
      ]"
    >
      <div class="flex h-16 items-center justify-between border-b border-gray-100 px-4">
        <span class="text-sm font-semibold text-myspa-navy">{{ t('header.menu') }}</span>
        <button
          type="button"
          class="flex h-8 w-8 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100"
          @click="closeMenu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="flex flex-col gap-4 p-4">
        <div>
          <p class="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
            {{ t('header.language') }}
          </p>
          <div class="flex overflow-hidden rounded-md border border-gray-200">
            <button
              type="button"
              :class="[
                'flex-1 px-4 py-2 text-sm font-medium transition-colors',
                locale === 'de'
                  ? 'bg-myspa-navy text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50',
              ]"
              @click="setLocale('de')"
            >
              Deutsch
            </button>
            <button
              type="button"
              :class="[
                'flex-1 px-4 py-2 text-sm font-medium transition-colors',
                locale === 'en'
                  ? 'bg-myspa-navy text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50',
              ]"
              @click="setLocale('en')"
            >
              English
            </button>
          </div>
        </div>

        <a
          :href="applyUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="mt-2 rounded-lg bg-myspa-blue px-4 py-3 text-center text-sm font-semibold text-white no-underline transition-colors hover:bg-myspa-blue/90"
          @click="closeMenu"
        >
          {{ t('header.applyCta') }}
        </a>
      </div>
    </aside>
  </Teleport>
</template>
