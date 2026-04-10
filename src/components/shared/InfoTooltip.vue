<template>
  <span class="relative inline-flex" @mouseenter="open" @mouseleave="show = false" @focusin="open" @focusout="show = false">
    <button
      ref="triggerRef"
      type="button"
      class="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white bg-myspa-navy/60 hover:bg-myspa-navy focus:outline-none focus:ring-2 focus:ring-myspa-navy/40"
      :aria-describedby="tooltipId"
      aria-haspopup="true"
    >
      ?
    </button>
    <span
      v-if="show"
      :id="tooltipId"
      ref="tooltipRef"
      role="tooltip"
      class="fixed z-[9999] whitespace-normal rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-lg"
      :style="tooltipStyle"
    >
      {{ text }}
    </span>
  </span>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue';

defineProps<{
  text: string;
}>();

let tooltipCounter = 0;

const show = ref(false);
const triggerRef = ref<HTMLButtonElement>();
const tooltipRef = ref<HTMLSpanElement>();
const tooltipId = `tooltip-${++tooltipCounter}`;

const tooltipStyle = ref<Record<string, string>>({});

async function open() {
  show.value = true;
  await nextTick();

  if (!triggerRef.value || !tooltipRef.value) return;

  const triggerRect = triggerRef.value.getBoundingClientRect();
  const tooltipEl = tooltipRef.value;

  const tooltipWidth = tooltipEl.offsetWidth;
  const tooltipHeight = tooltipEl.offsetHeight;
  const gap = 8;
  const padding = 8;

  let top = triggerRect.bottom + gap;
  let left = triggerRect.left + triggerRect.width / 2 - tooltipWidth / 2;

  if (left < padding) {
    left = padding;
  }
  if (left + tooltipWidth > window.innerWidth - padding) {
    left = window.innerWidth - padding - tooltipWidth;
  }

  if (top + tooltipHeight > window.innerHeight - padding) {
    top = triggerRect.top - tooltipHeight - gap;
  }

  tooltipStyle.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    minWidth: '200px',
    maxWidth: '280px',
  };
}
</script>
