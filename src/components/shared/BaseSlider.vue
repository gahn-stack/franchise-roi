<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between gap-2">
      <label class="text-sm font-medium text-gray-700">
        {{ label }}
      </label>
      <div class="flex items-center gap-2">
        <span class="text-sm font-semibold text-myspa-navy">
          {{ formattedValue }}
        </span>
        <InfoTooltip v-if="tooltipText" :text="tooltipText" />
      </div>
    </div>
    <div class="flex items-center gap-3">
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        :aria-label="label"
        :aria-valuemin="min"
        :aria-valuemax="max"
        :aria-valuenow="modelValue"
        class="slider h-2 flex-1 cursor-pointer appearance-none rounded-full"
        :style="sliderStyle"
        @input="onSliderInput"
      />
      <input
        type="number"
        :value="modelValue"
        :min="min"
        :max="max"
        :step="step"
        class="w-20 rounded-lg border border-gray-300 px-2 py-1 text-center text-sm tabular-nums focus:border-myspa-navy focus:outline-none focus:ring-1 focus:ring-myspa-navy/30"
        @change="onNumberChange"
        @blur="onNumberBlur"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import InfoTooltip from './InfoTooltip.vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    min: number;
    max: number;
    step?: number;
    label?: string;
    formatFn?: (value: number) => string;
    tooltipText?: string;
  }>(),
  {
    step: 100,
    label: '',
    formatFn: undefined,
    tooltipText: undefined,
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const formattedValue = computed(() => {
  if (props.formatFn) return props.formatFn(props.modelValue);
  return String(props.modelValue);
});

const sliderStyle = computed(() => {
  const pct = ((props.modelValue - props.min) / (props.max - props.min)) * 100;
  return {
    background: `linear-gradient(to right, #1c2b6e 0%, #1c2b6e ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`,
  };
});

function clamp(value: number): number {
  const rounded = Math.round(value / props.step) * props.step;
  return Math.min(Math.max(rounded, props.min), props.max);
}

function onSliderInput(event: Event) {
  const value = Number((event.target as HTMLInputElement).value);
  emit('update:modelValue', clamp(value));
}

function onNumberChange(event: Event) {
  const raw = Number((event.target as HTMLInputElement).value);
  if (Number.isNaN(raw)) return;
  emit('update:modelValue', clamp(raw));
}

function onNumberBlur(event: Event) {
  const input = event.target as HTMLInputElement;
  const raw = Number(input.value);
  if (Number.isNaN(raw)) {
    input.value = String(props.modelValue);
    return;
  }
  const clamped = clamp(raw);
  input.value = String(clamped);
  emit('update:modelValue', clamped);
}
</script>
