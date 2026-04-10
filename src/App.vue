<script setup lang="ts">
import AppFooter from '@/components/layout/AppFooter.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />

    <main class="mx-auto w-full flex-1 max-w-7xl px-4 pt-20 pb-12 sm:px-6 lg:px-8">
      <Suspense>
        <RouterView />
        <template #fallback>
          <div class="flex h-64 items-center justify-center">
            <div
              class="h-8 w-8 animate-spin rounded-full border-4 border-myspa-navy/20 border-t-myspa-navy"
            />
          </div>
        </template>
      </Suspense>
    </main>

    <AppFooter />
  </div>
</template>
