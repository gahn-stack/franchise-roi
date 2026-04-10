<template>
  <div class="space-y-6">
    <MetricsGrid :metrics="metrics" />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <BaseCard :title="t('calculator.charts.breakEvenTitle')">
        <BreakEvenChart :projections="projections" :total-investment="metrics.totalInvestment" />
      </BaseCard>
      <BaseCard :title="t('calculator.charts.revenueTitle')">
        <RevenueChart :projections="projections" />
      </BaseCard>
    </div>

    <p class="text-xs leading-relaxed text-gray-500">
      {{ t('calculator.disclaimer') }}
    </p>

    <div class="flex flex-col gap-3 sm:flex-row sm:justify-center">
      <BaseButton variant="primary" size="lg" @click="openApplyUrl">
        {{ t('calculator.cta.apply') }}
      </BaseButton>
      <BaseButton variant="outline" size="lg" disabled>
        {{ t('calculator.cta.share') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import BreakEvenChart from '@/components/calculator/BreakEvenChart.vue';
import MetricsGrid from '@/components/calculator/MetricsGrid.vue';
import RevenueChart from '@/components/calculator/RevenueChart.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import BaseCard from '@/components/shared/BaseCard.vue';
import type { MonthlyProjection, RoiMetrics } from '@/models/RoiResult';

const props = defineProps<{
  metrics: RoiMetrics;
  projections: MonthlyProjection[];
}>();

const { t } = useI18n();

const applyUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_FRANCHISE_APPLY_URL;
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', 'roi-calculator');
  url.searchParams.set('utm_medium', 'web');
  url.searchParams.set('utm_campaign', 'franchise-apply');
  return url.toString();
});

function openApplyUrl() {
  window.open(applyUrl.value, '_blank', 'noopener,noreferrer');
}
</script>
