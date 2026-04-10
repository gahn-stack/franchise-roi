import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type { InvestmentInputs } from '@/models/Investment';
import type { RevenueInputs } from '@/models/Revenue';
import { DEFAULT_INVESTMENT, DEFAULT_REVENUE } from '@/utils/constants';

const STORAGE_KEY_INVESTMENT = 'myspa-franchise-roi-investment';
const STORAGE_KEY_REVENUE = 'myspa-franchise-roi-revenue';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export const useWizardStore = defineStore('wizard', () => {
  const currentStep = ref(0);
  const investment = ref<InvestmentInputs>(
    loadFromStorage(STORAGE_KEY_INVESTMENT, DEFAULT_INVESTMENT),
  );
  const revenue = ref<RevenueInputs>(loadFromStorage(STORAGE_KEY_REVENUE, DEFAULT_REVENUE));

  watch(
    investment,
    (val) => {
      localStorage.setItem(STORAGE_KEY_INVESTMENT, JSON.stringify(val));
    },
    { deep: true },
  );

  watch(
    revenue,
    (val) => {
      localStorage.setItem(STORAGE_KEY_REVENUE, JSON.stringify(val));
    },
    { deep: true },
  );

  function setStep(step: number) {
    currentStep.value = step;
  }

  function updateInvestment(payload: Partial<InvestmentInputs>) {
    investment.value = { ...investment.value, ...payload };
  }

  function updateRevenue(payload: Partial<RevenueInputs>) {
    revenue.value = { ...revenue.value, ...payload };
  }

  function reset() {
    currentStep.value = 0;
    investment.value = { ...DEFAULT_INVESTMENT };
    revenue.value = { ...DEFAULT_REVENUE };
  }

  return { currentStep, investment, revenue, setStep, updateInvestment, updateRevenue, reset };
});
