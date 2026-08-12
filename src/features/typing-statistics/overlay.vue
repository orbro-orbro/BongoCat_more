<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useStatisticsStore } from '@/stores/statistics'

const statisticsStore = useStatisticsStore()
const { totalCount, cpm, enabled, overlayVisible } = storeToRefs(statisticsStore)

const numberFormatter = new Intl.NumberFormat()
</script>

<template>
  <div
    v-if="enabled && overlayVisible"
    aria-live="polite"
    class="typing-statistics-overlay"
  >
    <span class="typing-statistics-overlay__metric">
      <span class="typing-statistics-overlay__label">{{ $t('statistics.total') }}</span>
      <span class="typing-statistics-overlay__value">{{ numberFormatter.format(totalCount) }}</span>
    </span>

    <span
      aria-hidden="true"
      class="typing-statistics-overlay__divider"
    />

    <span class="typing-statistics-overlay__metric">
      <span
        aria-hidden="true"
        class="typing-statistics-overlay__pulse"
      />
      <span class="typing-statistics-overlay__label">{{ $t('statistics.speed') }}</span>
      <span class="typing-statistics-overlay__value">{{ cpm }}</span>
      <span class="typing-statistics-overlay__unit">CPM</span>
    </span>
  </div>
</template>

<style scoped>
.typing-statistics-overlay {
  position: absolute;
  z-index: 20;
  bottom: max(8px, 2.5vh);
  left: 50%;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 16px);
  padding: 5px 9px;
  color: rgb(255 255 255 / 92%);
  font-family: ui-monospace, 'Cascadia Code', 'SFMono-Regular', Consolas, monospace;
  font-size: clamp(9px, 2.7vw, 12px);
  line-height: 1;
  white-space: nowrap;
  pointer-events: none;
  user-select: none;
  background: rgb(13 19 31 / 74%);
  border: 1px solid rgb(255 255 255 / 12%);
  border-radius: 999px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 20%);
  transform: translateX(-50%);
  backdrop-filter: blur(6px);
}

.typing-statistics-overlay__metric {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
}

.typing-statistics-overlay__label,
.typing-statistics-overlay__unit {
  color: rgb(255 255 255 / 58%);
  font-size: 0.78em;
  letter-spacing: 0.04em;
}

.typing-statistics-overlay__value {
  font-variant-numeric: tabular-nums;
  font-weight: 650;
}

.typing-statistics-overlay__divider {
  width: 1px;
  height: 10px;
  background: rgb(255 255 255 / 16%);
}

.typing-statistics-overlay__pulse {
  width: 5px;
  height: 5px;
  background: #60a5fa;
  border-radius: 50%;
  box-shadow: 0 0 0 3px rgb(96 165 250 / 14%);
}
</style>
