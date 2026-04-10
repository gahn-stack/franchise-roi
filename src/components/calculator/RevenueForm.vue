<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <BaseSlider
      v-for="field in revenueFields"
      :key="field.key"
      :model-value="wizardStore.revenue[field.key]"
      :min="field.range.min"
      :max="field.range.max"
      :step="field.range.step"
      :label="t(`calculator.revenue.${field.key}`)"
      :tooltip-text="te(`calculator.revenue.${field.key}Tooltip`) ? t(`calculator.revenue.${field.key}Tooltip`) : undefined"
      :format-fn="field.formatFn"
      @update:model-value="(v: number) => wizardStore.updateRevenue({ [field.key]: v })"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseSlider from '@/components/shared/BaseSlider.vue';
import type { RevenueInputs } from '@/models/Revenue';
import { useWizardStore } from '@/stores/wizard.store';
import { REVENUE_RANGES } from '@/utils/constants';
import { formatCurrency, formatNumber, formatPercent } from '@/utils/formatters';

const { t, te, locale } = useI18n();
const wizardStore = useWizardStore();

const loc = computed(() => locale.value as 'de' | 'en');

type RevenueField = keyof RevenueInputs;

interface FieldConfig {
  key: RevenueField;
  range: { min: number; max: number; step: number };
  formatFn: (value: number) => string;
}

const revenueFields = computed<FieldConfig[]>(() => [
  {
    key: 'visitorsPerMonth',
    range: REVENUE_RANGES.visitorsPerMonth,
    formatFn: (v) => formatNumber(v, loc.value),
  },
  {
    key: 'averageTicket',
    range: REVENUE_RANGES.averageTicket,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'occupancyRateYear1',
    range: REVENUE_RANGES.occupancyRateYear1,
    formatFn: (v) => formatPercent(v, loc.value),
  },
  {
    key: 'occupancyRateYear2',
    range: REVENUE_RANGES.occupancyRateYear2,
    formatFn: (v) => formatPercent(v, loc.value),
  },
  {
    key: 'occupancyRateYear3',
    range: REVENUE_RANGES.occupancyRateYear3,
    formatFn: (v) => formatPercent(v, loc.value),
  },
  {
    key: 'monthlyGrowthRate',
    range: REVENUE_RANGES.monthlyGrowthRate,
    formatFn: (v) => formatPercent(v, loc.value),
  },
  {
    key: 'fbUpliftPercent',
    range: REVENUE_RANGES.fbUpliftPercent,
    formatFn: (v) => formatPercent(v, loc.value),
  },
]);
</script>
