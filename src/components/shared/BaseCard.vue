<template>
  <div class="rounded-xl border border-gray-100 bg-white shadow-sm">
    <div v-if="title" class="border-b border-gray-100 px-5 py-3">
      <h3 class="text-sm font-semibold text-gray-800">{{ title }}</h3>
    </div>
    <div :class="noPadding ? '' : 'p-5'">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    noPadding?: boolean;
  }>(),
  {
    title: undefined,
    noPadding: false,
  },
);
</script>
