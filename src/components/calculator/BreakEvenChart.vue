<template>
  <div class="h-64 w-full md:h-80 lg:h-96">
    <Line v-if="hasData" :data="chartData" :options="chartOptions" :plugins="plugins" />
    <div v-else class="flex h-full items-center justify-center text-gray-400">
      {{ t('calculator.noData') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CategoryScale,
  Chart as ChartJS,
  type ChartOptions,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { computed } from 'vue';
import { Line } from 'vue-chartjs';
import { useI18n } from 'vue-i18n';
import type { MonthlyProjection } from '@/models/RoiResult';
import { formatCurrency } from '@/utils/formatters';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

const props = defineProps<{
  projections: MonthlyProjection[];
  totalInvestment: number;
}>();

const { t, locale } = useI18n();

const loc = computed(() => locale.value as 'de' | 'en');

const hasData = computed(() => props.projections.length > 0);

const breakEvenMonth = computed(() => {
  for (const p of props.projections) {
    if (p.cumulativeProfit >= 0) return p.month;
  }
  return null;
});

const chartData = computed(() => ({
  labels: props.projections.map((p) => `${p.month}`),
  datasets: [
    {
      label: t('calculator.charts.cumulativeProfit'),
      data: props.projections.map((p) => p.cumulativeProfit),
      borderColor: '#1c2b6e',
      backgroundColor: '#1c2b6e',
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 4,
      fill: {
        target: 'origin',
        above: 'rgba(16, 185, 129, 0.15)',
        below: 'rgba(239, 68, 68, 0.15)',
      },
      tension: 0.3,
    },
    {
      label: t('calculator.charts.breakEven'),
      data: props.projections.map(() => 0),
      borderColor: 'rgba(107, 114, 128, 0.5)',
      borderWidth: 1,
      borderDash: [6, 4],
      pointRadius: 0,
      fill: false,
    },
  ],
}));

const breakEvenLinePlugin = {
  id: 'breakEvenLine',
  afterDraw(chart: ChartJS) {
    if (breakEvenMonth.value === null) return;
    const xAxis = chart.scales.x;
    const yAxis = chart.scales.y;
    const idx = breakEvenMonth.value - 1;
    if (idx < 0 || idx >= props.projections.length) return;

    const x = xAxis.getPixelForValue(idx);
    const ctx = chart.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(x, yAxis.top);
    ctx.lineTo(x, yAxis.bottom);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#1c2b6e';
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = '#1c2b6e';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${t('calculator.charts.breakEvenMonth', { month: breakEvenMonth.value })}`,
      x,
      yAxis.top - 6,
    );
    ctx.restore();
  },
};

const plugins = [breakEvenLinePlugin];

const chartOptions = computed<ChartOptions<'line'>>(() => ({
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
        pointStyle: 'line',
        filter: (item: { text: string }) => item.text !== t('calculator.charts.breakEven'),
      },
    },
    tooltip: {
      callbacks: {
        label: (ctx) => {
          if (ctx.dataset.label === t('calculator.charts.breakEven')) return undefined;
          return `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y ?? 0, loc.value)}`;
        },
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
