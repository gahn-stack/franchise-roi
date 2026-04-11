<template>
  <span
    class="relative inline-flex"
    @mouseenter="open"
    @mouseleave="scheduleClose"
    @focusin="open"
    @focusout="scheduleClose"
    @touchstart.prevent="toggle"
    @click.stop
  >
    <button
      ref="triggerRef"
      type="button"
      class="inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white bg-myspa-navy/60 hover:bg-myspa-navy focus:outline-none focus:ring-2 focus:ring-myspa-navy/40"
      :aria-describedby="tooltipId"
      aria-haspopup="true"
    >
      ?
    </button>
    <Teleport to="body">
      <span
        v-if="show"
        :id="tooltipId"
        ref="tooltipRef"
        role="tooltip"
        class="fixed z-[9999] whitespace-normal rounded-lg bg-gray-900 px-3 py-2 text-xs text-white shadow-lg"
        :style="tooltipStyle"
        @mouseenter="cancelClose"
        @mouseleave="scheduleClose"
        @touchstart.stop
      >
        {{ text }}
      </span>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue';

defineProps<{
  text: string;
}>();

let tooltipCounter = 0;

const show = ref(false);
const triggerRef = ref<HTMLButtonElement>();
const tooltipRef = ref<HTMLSpanElement>();
const tooltipId = `tooltip-${++tooltipCounter}`;

const tooltipStyle = ref<Record<string, string>>({});

let closeTimer: ReturnType<typeof setTimeout> | null = null;

function scheduleClose() {
  closeTimer = setTimeout(() => {
    show.value = false;
  }, 150);
}

function cancelClose() {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
}

function toggle() {
  if (show.value) {
    show.value = false;
  } else {
    open();
  }
}

function position() {
  if (!triggerRef.value || !tooltipRef.value) return;

  const triggerRect = triggerRef.value.getBoundingClientRect();
  const tooltipEl = tooltipRef.value;

  const tooltipWidth = tooltipEl.offsetWidth;
  const tooltipHeight = tooltipEl.offsetHeight;
  const gap = 8;
  const padding = 12;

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

  if (top < padding) {
    top = padding;
  }

  tooltipStyle.value = {
    position: 'fixed',
    top: `${top}px`,
    left: `${left}px`,
    minWidth: '200px',
    maxWidth: '280px',
  };
}

async function open() {
  cancelClose();
  tooltipStyle.value = {
    position: 'fixed',
    top: '-9999px',
    left: '0px',
    minWidth: '200px',
    maxWidth: '280px',
  };
  show.value = true;
  await nextTick();
  position();
}

function dismiss() {
  show.value = false;
}

function onScroll() {
  if (show.value) dismiss();
}

function onOutsideTouch(e: TouchEvent) {
  if (!tooltipRef.value || !triggerRef.value) return;
  const target = e.target as Node;
  if (!tooltipRef.value.contains(target) && !triggerRef.value.contains(target)) {
    dismiss();
  }
}

function onDocumentClick(e: MouseEvent) {
  if (!tooltipRef.value || !triggerRef.value) return;
  const target = e.target as Node;
  if (!tooltipRef.value.contains(target) && !triggerRef.value.contains(target)) {
    dismiss();
  }
}

window.addEventListener('scroll', onScroll, true);
window.addEventListener('resize', onScroll);
document.addEventListener('touchstart', onOutsideTouch, { passive: true });
document.addEventListener('click', onDocumentClick, true);

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll, true);
  window.removeEventListener('resize', onScroll);
  document.removeEventListener('touchstart', onOutsideTouch);
  document.removeEventListener('click', onDocumentClick, true);
  if (closeTimer) clearTimeout(closeTimer);
});
</script>
