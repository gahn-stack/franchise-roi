<template>
  <div class="h-64 w-full md:h-80 lg:h-96">
    <Bar v-if="hasData" :data="chartData" :options="chartOptions" />
    <div v-else class="flex h-full items-center justify-center text-gray-400">
      {{ t('calculator.noData') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  type ChartOptions,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { computed } from 'vue';
import { Bar } from 'vue-chartjs';
import { useI18n } from 'vue-i18n';
import type { MonthlyProjection } from '@/models/RoiResult';
import { formatCurrency } from '@/utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const props = defineProps<{
  projections: MonthlyProjection[];
}>();

const { t, locale } = useI18n();

const loc = computed(() => locale.value as 'de' | 'en');

const hasData = computed(() => props.projections.length > 0);

const chartData = computed(() => ({
  labels: props.projections.map((p) => `${p.month}`),
  datasets: [
    {
      label: t('calculator.charts.revenue'),
      data: props.projections.map((p) => p.revenue),
      backgroundColor: 'rgba(37, 99, 235, 0.7)',
      borderColor: '#2563eb',
      borderWidth: 1,
      borderRadius: 2,
    },
    {
      label: t('calculator.charts.costs'),
      data: props.projections.map((p) => p.costs),
      backgroundColor: 'rgba(245, 158, 11, 0.7)',
      borderColor: '#f59e0b',
      borderWidth: 1,
      borderRadius: 2,
    },
  ],
}));

const chartOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: {
    intersect: false,
    mode: 'index' as const,
  },
  plugins: {
    legend: {
      display: true,
      position: 'top' as const,
      labels: {
        usePointStyle: true,
        pointStyle: 'rectRounded',
      },
    },
    tooltip: {
      callbacks: {
        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0, loc.value)}`,
      },
    },
  },
  scales: {
    x: {
      title: {
        display: true,
        text: t('calculator.charts.months'),
      },
      grid: { display: false },
    },
    y: {
      title: {
        display: true,
        text: t('calculator.charts.euros'),
      },
      ticks: {
        callback: (value: string | number) => formatCurrency(Number(value), loc.value),
      },
    },
  },
}));
</script>
