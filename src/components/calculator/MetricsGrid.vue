<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <BaseCard v-for="metric in metricCards" :key="metric.key">
      <div class="flex flex-col gap-1">
        <span class="text-xs font-medium uppercase tracking-wide text-gray-500">
          {{ metric.label }}
        </span>
        <span class="text-xl font-bold tabular-nums" :class="metric.colorClass">
          {{ metric.formattedValue }}
        </span>
      </div>
    </BaseCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import BaseCard from '@/components/shared/BaseCard.vue';
import type { RoiMetrics } from '@/models/RoiResult';
import { formatCurrency, formatMonth, formatPercent } from '@/utils/formatters';

const props = defineProps<{
  metrics: RoiMetrics;
}>();

const { t, locale } = useI18n();

const loc = computed(() => locale.value as 'de' | 'en');

type ColorClass = 'text-myspa-green' | 'text-myspa-red' | 'text-myspa-amber' | 'text-gray-900';

interface MetricCard {
  key: string;
  label: string;
  formattedValue: string;
  colorClass: ColorClass;
}

function profitColor(value: number): ColorClass {
  if (value > 0) return 'text-myspa-green';
  if (value < 0) return 'text-myspa-red';
  return 'text-gray-900';
}

function breakEvenColor(month: number | null): ColorClass {
  if (month === null) return 'text-myspa-red';
  if (month < 24) return 'text-myspa-green';
  if (month < 36) return 'text-myspa-amber';
  return 'text-myspa-red';
}

function paybackColor(month: number | null): ColorClass {
  if (month === null) return 'text-myspa-red';
  if (month <= 24) return 'text-myspa-green';
  return 'text-myspa-red';
}

const metricCards = computed<MetricCard[]>(() => [
  {
    key: 'totalInvestment',
    label: t('calculator.metrics.totalInvestment'),
    formattedValue: formatCurrency(props.metrics.totalInvestment, loc.value),
    colorClass: 'text-gray-900',
  },
  {
    key: 'monthlyFixedCosts',
    label: t('calculator.metrics.monthlyFixedCosts'),
    formattedValue: formatCurrency(props.metrics.monthlyFixedCosts, loc.value),
    colorClass: 'text-gray-900',
  },
  {
    key: 'monthlyRevenueYear1Avg',
    label: t('calculator.metrics.monthlyRevenueYear1Avg'),
    formattedValue: formatCurrency(props.metrics.monthlyRevenueYear1Avg, loc.value),
    colorClass: profitColor(props.metrics.monthlyRevenueYear1Avg),
  },
  {
    key: 'monthlyProfitYear1Avg',
    label: t('calculator.metrics.monthlyProfitYear1Avg'),
    formattedValue: formatCurrency(props.metrics.monthlyProfitYear1Avg, loc.value),
    colorClass: profitColor(props.metrics.monthlyProfitYear1Avg),
  },
  {
    key: 'breakEvenMonth',
    label: t('calculator.metrics.breakEvenMonth'),
    formattedValue: formatMonth(props.metrics.breakEvenMonth, loc.value),
    colorClass: breakEvenColor(props.metrics.breakEvenMonth),
  },
  {
    key: 'paybackPeriodMonths',
    label: t('calculator.metrics.paybackPeriod'),
    formattedValue: formatMonth(props.metrics.paybackPeriodMonths, loc.value),
    colorClass: paybackColor(props.metrics.paybackPeriodMonths),
  },
  {
    key: 'threeYearNetProfit',
    label: t('calculator.metrics.threeYearNetProfit'),
    formattedValue: formatCurrency(props.metrics.threeYearNetProfit, loc.value),
    colorClass: profitColor(props.metrics.threeYearNetProfit),
  },
  {
    key: 'threeYearROI',
    label: t('calculator.metrics.threeYearRoi'),
    formattedValue: formatPercent(props.metrics.threeYearROI, loc.value),
    colorClass: props.metrics.threeYearROI > 0 ? 'text-myspa-green' : 'text-myspa-red',
  },
]);
</script>
