<template>
  <button
    :disabled="disabled"
    :class="buttonClasses"
    class="inline-flex items-center justify-center rounded-lg font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
  >
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
  }>(),
  {
    variant: 'primary',
    size: 'md',
    disabled: false,
  },
);

const sizeClasses: Record<string, string> = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3 text-base',
};

const variantClasses: Record<string, string> = {
  primary: 'bg-myspa-navy text-white hover:bg-myspa-navy/90 focus:ring-myspa-navy/50',
  secondary: 'bg-myspa-blue text-white hover:bg-myspa-blue/90 focus:ring-myspa-blue/50',
  outline:
    'border-2 border-myspa-navy text-myspa-navy hover:bg-myspa-navy/5 focus:ring-myspa-navy/50',
};

const buttonClasses = computed(() => [sizeClasses[props.size], variantClasses[props.variant]]);
</script>
