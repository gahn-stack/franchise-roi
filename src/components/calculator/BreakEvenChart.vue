<template>
  <div>
    <div v-if="showSensitivity" class="mb-3 flex items-center justify-end gap-2">
      <span class="text-xs font-medium text-gray-500">
        {{ t('calculator.charts.sensitivity') }}
      </span>
      <button
        type="button"
        :aria-pressed="sensitivityEnabled"
        :class="[
          'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-myspa-blue/50',
          sensitivityEnabled ? 'bg-myspa-navy' : 'bg-gray-300',
        ]"
        @click="sensitivityEnabled = !sensitivityEnabled"
      >
        <span
          :class="[
            'pointer-events-none inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm ring-0 transition-transform duration-200 ease-in-out',
            sensitivityEnabled ? 'translate-x-4' : 'translate-x-0',
          ]"
        />
      </button>
    </div>
    <div class="h-64 w-full md:h-80 lg:h-96">
      <Line v-if="hasData" :data="chartData" :options="chartOptions" :plugins="plugins" />
      <div v-else class="flex h-full items-center justify-center text-gray-400">
        {{ t('calculator.noData') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  CategoryScale,
  type ChartData,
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
import { computed, ref } from 'vue';
import { Line } from 'vue-chartjs';
import { useI18n } from 'vue-i18n';
import { calculateMonthlyProjection } from '@/composables/useRoiCalculation';
import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';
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

const props = withDefaults(
  defineProps<{
    projections: MonthlyProjection[];
    totalInvestment: number;
    showSensitivity?: boolean;
    investment?: InvestmentInputs;
    revenue?: RevenueInputs;
  }>(),
  {
    showSensitivity: false,
    investment: undefined,
    revenue: undefined,
  },
);

const { t, locale } = useI18n();

const loc = computed(() => locale.value as 'de' | 'en');

const sensitivityEnabled = ref(false);

const hasData = computed(() => props.projections.length > 0);

const breakEvenMonth = computed(() => {
  for (const p of props.projections) {
    if (p.cumulativeProfit >= 0) return p.month;
  }
  return null;
});

const optimisticProjections = computed<MonthlyProjection[]>(() => {
  if (!sensitivityEnabled.value || !props.revenue || !props.investment) return [];
  const boostedRevenue: RevenueInputs = {
    ...props.revenue,
    averageTicket: props.revenue.averageTicket * 1.15,
    visitorsPerMonth: props.revenue.visitorsPerMonth * 1.15,
  };
  return calculateMonthlyProjection(props.investment, boostedRevenue);
});

const conservativeProjections = computed<MonthlyProjection[]>(() => {
  if (!sensitivityEnabled.value || !props.revenue || !props.investment) return [];
  const reducedRevenue: RevenueInputs = {
    ...props.revenue,
    averageTicket: props.revenue.averageTicket * 0.85,
    visitorsPerMonth: props.revenue.visitorsPerMonth * 0.85,
  };
  return calculateMonthlyProjection(props.investment, reducedRevenue);
});

const chartData = computed<ChartData<'line'>>(() => {
  const datasets: ChartData<'line'>['datasets'] = [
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
  ];

  if (
    sensitivityEnabled.value &&
    optimisticProjections.value.length > 0 &&
    conservativeProjections.value.length > 0
  ) {
    datasets.push({
      label: t('calculator.charts.optimistic'),
      data: optimisticProjections.value.map((p) => p.cumulativeProfit),
      borderColor: 'rgba(16, 185, 129, 0.6)',
      backgroundColor: 'rgba(16, 185, 129, 0.12)',
      borderWidth: 1,
      pointRadius: 0,
      pointHoverRadius: 3,
      borderDash: [4, 4],
      fill: '+1',
      tension: 0.3,
    });

    datasets.push({
      label: t('calculator.charts.conservative'),
      data: conservativeProjections.value.map((p) => p.cumulativeProfit),
      borderColor: 'rgba(239, 68, 68, 0.6)',
      backgroundColor: 'rgba(239, 68, 68, 0.08)',
      borderWidth: 1,
      pointRadius: 0,
      pointHoverRadius: 3,
      borderDash: [4, 4],
      fill: false,
      tension: 0.3,
    });
  }

  datasets.push({
    label: t('calculator.charts.breakEven'),
    data: props.projections.map(() => 0),
    borderColor: 'rgba(107, 114, 128, 0.5)',
    borderWidth: 1,
    borderDash: [6, 4],
    pointRadius: 0,
    fill: false,
  });

  return {
    labels: props.projections.map((p) => `${p.month}`),
    datasets,
  };
});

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

const hiddenLabels = computed(() => {
  const hidden = [t('calculator.charts.breakEven')];
  if (!sensitivityEnabled.value) {
    hidden.push(t('calculator.charts.optimistic'));
    hidden.push(t('calculator.charts.conservative'));
  }
  return hidden;
});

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
        filter: (item: { text: string }) => !hiddenLabels.value.includes(item.text),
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
