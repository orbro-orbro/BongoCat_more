import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useStatisticsStore = defineStore('statistics', () => {
  const totalCount = ref(0)
  const cpm = ref(0)
  const enabled = ref(true)
  const overlayVisible = ref(true)

  return { totalCount, cpm, enabled, overlayVisible }
}, {
  tauri: {
    filterKeys: ['cpm'],
  },
})
