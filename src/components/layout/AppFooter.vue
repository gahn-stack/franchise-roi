<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>

<template>
  <footer class="bg-myspa-navy text-white">
    <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="grid gap-8 sm:grid-cols-2">
        <div>
          <p class="text-sm text-white/80">
            {{ t('footer.rightsReserved') }}
          </p>
        </div>

        <div>
          <p class="text-xs leading-relaxed text-white/60">
            {{ t('footer.attribution') }}
          </p>
        </div>
      </div>

      <div class="mt-8 border-t border-white/10 pt-6">
        <p class="text-xs leading-relaxed text-white/50">
          {{ t('footer.disclaimer') }}
        </p>
      </div>
    </div>
  </footer>
</template>
