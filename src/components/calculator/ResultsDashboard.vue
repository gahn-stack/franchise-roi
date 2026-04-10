<template>
  <div ref="dashboardRef" class="space-y-6">
    <MetricsGrid :metrics="metrics" />

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <BaseCard :title="t('calculator.charts.breakEvenTitle')">
        <BreakEvenChart
          :projections="projections"
          :total-investment="metrics.totalInvestment"
          :show-sensitivity="true"
          :investment="investment"
          :revenue="revenue"
        />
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
      <BaseButton variant="secondary" size="lg" :disabled="isGeneratingPdf" @click="handleShare">
        {{ shareLabel }}
      </BaseButton>
      <BaseButton variant="outline" size="lg" :disabled="isGeneratingPdf" @click="handlePdfDownload">
        {{ isGeneratingPdf ? t('pdf.generating') : t('pdf.download') }}
      </BaseButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import BreakEvenChart from '@/components/calculator/BreakEvenChart.vue';
import MetricsGrid from '@/components/calculator/MetricsGrid.vue';
import RevenueChart from '@/components/calculator/RevenueChart.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import BaseCard from '@/components/shared/BaseCard.vue';
import { copyShareUrl } from '@/composables/useShareUrl';
import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';
import type { MonthlyProjection, RoiMetrics } from '@/models/RoiResult';
import { useLocationStore } from '@/stores/location.store';
import { useWizardStore } from '@/stores/wizard.store';
import { generatePdfReport } from '@/utils/pdfGenerator';

const props = defineProps<{
  metrics: RoiMetrics;
  projections: MonthlyProjection[];
}>();

const { t, locale } = useI18n();
const wizardStore = useWizardStore();
const locationStore = useLocationStore();

const investment = computed(() => wizardStore.investment);
const revenue = computed(() => wizardStore.revenue);
const cityName = computed(() => locationStore.selectedCity?.name);

const isGeneratingPdf = ref(false);
const shareCopied = ref(false);

// Root element for scoped DOM queries
const dashboardRef = ref<HTMLDivElement | null>(null);

const loc = computed(() => locale.value as 'de' | 'en');

const shareLabel = computed(() =>
  shareCopied.value ? t('calculator.cta.copied') : t('calculator.cta.share'),
);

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

async function handleShare() {
  const cityId = locationStore.selectedCity?.id;
  const success = await copyShareUrl(wizardStore.investment, wizardStore.revenue, cityId);
  if (success) {
    shareCopied.value = true;
    setTimeout(() => {
      shareCopied.value = false;
    }, 2000);
  }
}

async function handlePdfDownload() {
  isGeneratingPdf.value = true;
  try {
    const root = dashboardRef.value;
    if (!root) return;
    const canvases = root.querySelectorAll<HTMLCanvasElement>('canvas');
    const breakEvenCanvas = canvases.length > 0 ? canvases[0] : null;
    const revenueCanvas = canvases.length > 1 ? canvases[1] : null;

    await generatePdfReport({
      metrics: props.metrics,
      projections: props.projections,
      investment: wizardStore.investment,
      revenue: wizardStore.revenue,
      breakEvenChartCanvas: breakEvenCanvas,
      revenueChartCanvas: revenueCanvas,
      locale: loc.value,
      cityName: cityName.value,
    });
  } finally {
    isGeneratingPdf.value = false;
  }
}
</script>
