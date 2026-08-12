<script setup lang="ts">
import { Button, Modal, Switch } from 'antdv-next'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'

import ProListItem from '@/components/pro-list-item/index.vue'
import ProList from '@/components/pro-list/index.vue'
import { useTypingStatistics } from '@/composables/useTypingStatistics'
import { useStatisticsStore } from '@/stores/statistics'

const statisticsStore = useStatisticsStore()
const { totalCount, cpm, enabled, overlayVisible } = storeToRefs(statisticsStore)
const { setEnabled, setOverlayVisible, reset } = useTypingStatistics()
const { t } = useI18n()
const numberFormatter = new Intl.NumberFormat()

function confirmReset() {
  Modal.confirm({
    title: t('statistics.resetConfirmTitle'),
    content: t('statistics.resetConfirmDescription'),
    okText: t('statistics.reset'),
    okType: 'danger',
    cancelText: t('statistics.cancel'),
    onOk: reset,
  })
}
</script>

<template>
  <ProList :title="$t('statistics.overview')">
    <div class="grid grid-cols-2 gap-4">
      <div class="b-1 b-solid p-5 bg-elevated b-border-sec rounded-lg">
        <div class="text-3 color-text-tertiary">
          {{ $t('statistics.total') }}
        </div>
        <div class="mt-2 text-8 font-semibold font-mono tabular-nums">
          {{ numberFormatter.format(totalCount) }}
        </div>
      </div>

      <div class="b-1 b-solid p-5 bg-elevated b-border-sec rounded-lg">
        <div class="flex items-center gap-2 text-3 color-text-tertiary">
          <span class="size-2 bg-blue-5 rounded-full" />
          {{ $t('statistics.recentSpeed') }}
        </div>
        <div class="mt-2 text-8 font-semibold font-mono tabular-nums">
          {{ cpm }} <span class="text-3.5 color-text-tertiary">CPM</span>
        </div>
      </div>
    </div>
  </ProList>

  <ProList :title="$t('statistics.settings')">
    <ProListItem
      :description="$t('statistics.enabledDescription')"
      :title="$t('statistics.enabled')"
    >
      <Switch
        :checked="enabled"
        @change="value => setEnabled(Boolean(value))"
      />
    </ProListItem>

    <ProListItem
      :description="$t('statistics.overlayDescription')"
      :title="$t('statistics.showOverlay')"
    >
      <Switch
        :checked="overlayVisible"
        :disabled="!enabled"
        @change="value => setOverlayVisible(Boolean(value))"
      />
    </ProListItem>
  </ProList>

  <ProList :title="$t('statistics.privacyTitle')">
    <ProListItem
      :description="$t('statistics.privacyDescription')"
      :title="$t('statistics.privacySummary')"
    />

    <ProListItem
      :description="$t('statistics.resetDescription')"
      :title="$t('statistics.reset')"
    >
      <Button
        danger
        @click="confirmReset"
      >
        {{ $t('statistics.reset') }}
      </Button>
    </ProListItem>
  </ProList>
</template>
