<template>
  <div class="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
    <h1 class="mb-8 text-center text-2xl font-bold text-myspa-navy sm:text-3xl">
      {{ t('calculator.title') }}
    </h1>
    <RoiWizard />
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import RoiWizard from '@/components/calculator/RoiWizard.vue';

const { t } = useI18n();
</script>
