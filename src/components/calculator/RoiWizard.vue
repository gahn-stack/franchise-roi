<template>
  <div class="space-y-8">
    <!-- Step Indicator -->
    <div class="flex items-center justify-center">
      <template v-for="(step, index) in steps" :key="step.key">
        <div class="flex flex-col items-center gap-1">
          <div
            :class="[
              'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors duration-200',
              index < currentStep
                ? 'bg-myspa-green text-white'
                : index === currentStep
                  ? 'bg-myspa-navy text-white'
                  : 'border-2 border-gray-300 bg-white text-gray-400',
            ]"
          >
            <svg
              v-if="index < currentStep"
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              stroke-width="3"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <span
            :class="[
              'text-xs font-medium',
              index <= currentStep ? 'text-myspa-navy' : 'text-gray-400',
            ]"
          >
            {{ step.label }}
          </span>
        </div>
        <div
          v-if="index < steps.length - 1"
          :class="[
            'self-start mx-3 h-0.5 w-10 sm:w-16',
            index < currentStep ? 'bg-myspa-green' : 'bg-gray-300',
          ]"
          style="margin-top: 20px;"
        />
      </template>
    </div>

    <!-- Step Content -->
    <div class="relative overflow-hidden">
      <Transition
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
        mode="out-in"
      >
        <InvestmentForm v-if="currentStep === 0" key="investment" />
        <RevenueForm v-else-if="currentStep === 1" key="revenue" />
        <ResultsDashboard
          v-else-if="currentStep === 2"
          key="results"
          :metrics="metrics"
          :projections="projections"
        />
      </Transition>
    </div>

    <!-- Navigation -->
    <div class="flex items-center justify-between border-t border-gray-200 pt-6">
      <BaseButton
        variant="outline"
        size="md"
        @click="goBack"
      >
        {{ currentStep === 0 ? t('calculator.wizard.backToHome') : t('calculator.wizard.back') }}
      </BaseButton>

      <BaseButton
        v-if="currentStep < steps.length - 1"
        variant="primary"
        size="md"
        @click="goForward"
      >
        {{ t('calculator.wizard.next') }}
      </BaseButton>
      <div v-else />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import InvestmentForm from '@/components/calculator/InvestmentForm.vue';
import ResultsDashboard from '@/components/calculator/ResultsDashboard.vue';
import RevenueForm from '@/components/calculator/RevenueForm.vue';
import BaseButton from '@/components/shared/BaseButton.vue';
import { useLocationData } from '@/composables/useLocationData';
import { calculateMonthlyProjection, calculateRoiMetrics } from '@/composables/useRoiCalculation';
import { decodeShareUrl } from '@/composables/useShareUrl';
import { useLocationStore } from '@/stores/location.store';
import { useWizardStore } from '@/stores/wizard.store';

const { t } = useI18n();
const router = useRouter();
const wizardStore = useWizardStore();
const locationStore = useLocationStore();
const { ensureLoaded, getDemographics } = useLocationData();

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  const shared = decodeShareUrl();
  if (shared.investment && shared.revenue) {
    wizardStore.updateInvestment(shared.investment);
    wizardStore.updateRevenue(shared.revenue);
    if (shared.cityId) {
      await ensureLoaded();
      locationStore.selectCityById(shared.cityId, getDemographics());
    }
    wizardStore.setStep(2);
  }
});

const currentStep = computed(() => wizardStore.currentStep);

const steps = computed(() => [
  { key: 'investment', label: t('calculator.wizard.stepInvestment') },
  { key: 'revenue', label: t('calculator.wizard.stepRevenue') },
  { key: 'results', label: t('calculator.wizard.stepResults') },
]);

const metrics = computed(() => calculateRoiMetrics(wizardStore.investment, wizardStore.revenue));

const projections = computed(() =>
  calculateMonthlyProjection(wizardStore.investment, wizardStore.revenue),
);

watch(currentStep, () => {
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
});

function goBack() {
  if (wizardStore.currentStep === 0) {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    router.push('/');
  } else if (wizardStore.currentStep > 0) {
    wizardStore.setStep(wizardStore.currentStep - 1);
  }
}

function goForward() {
  if (wizardStore.currentStep < steps.value.length - 1) {
    wizardStore.setStep(wizardStore.currentStep + 1);
  }
}
</script>
