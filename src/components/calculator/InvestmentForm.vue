<template>
  <div class="grid gap-5 sm:grid-cols-2">
    <BaseSlider
      v-for="field in investmentFields"
      :key="field.key"
      :model-value="wizardStore.investment[field.key]"
      :min="field.range.min"
      :max="field.range.max"
      :step="field.range.step"
      :label="t(`calculator.investments.${field.key}`)"
      :tooltip-text="te(`calculator.investments.${field.key}Tooltip`) ? t(`calculator.investments.${field.key}Tooltip`) : undefined"
      :format-fn="field.formatFn"
      @update:model-value="(v: number) => wizardStore.updateInvestment({ [field.key]: v })"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseSlider from '@/components/shared/BaseSlider.vue';
import type { InvestmentInputs } from '@/models/Investment';
import { useWizardStore } from '@/stores/wizard.store';
import { INVESTMENT_RANGES } from '@/utils/constants';
import { formatCurrency, formatNumber } from '@/utils/formatters';

const { t, te, locale } = useI18n();
const wizardStore = useWizardStore();

const loc = computed(() => locale.value as 'de' | 'en');

type InvestmentField = keyof InvestmentInputs;

interface FieldConfig {
  key: InvestmentField;
  range: { min: number; max: number; step: number };
  formatFn: (value: number) => string;
}

const investmentFields = computed<FieldConfig[]>(() => [
  {
    key: 'franchiseFee',
    range: INVESTMENT_RANGES.franchiseFee,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'renovation',
    range: INVESTMENT_RANGES.renovation,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'equipment',
    range: INVESTMENT_RANGES.equipment,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'marketingLaunch',
    range: INVESTMENT_RANGES.marketingLaunch,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'rentMonthly',
    range: INVESTMENT_RANGES.rentMonthly,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'staffCount',
    range: INVESTMENT_RANGES.staffCount,
    formatFn: (v) => `${formatNumber(v, loc.value)} Personen`,
  },
  {
    key: 'staffCostMonthly',
    range: INVESTMENT_RANGES.staffCostMonthly,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
  {
    key: 'insuranceMiscMonthly',
    range: INVESTMENT_RANGES.insuranceMiscMonthly,
    formatFn: (v) => formatCurrency(v, loc.value),
  },
]);
</script>
