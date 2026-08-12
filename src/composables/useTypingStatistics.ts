import type { UnlistenFn } from '@tauri-apps/api/event'

import { emit, listen } from '@tauri-apps/api/event'
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow'

import type { TypingStatisticsSnapshot } from '@/features/typing-statistics/runtime'

import { TypingStatisticsRuntime } from '@/features/typing-statistics/runtime'
import { useStatisticsStore } from '@/stores/statistics'

export const TYPING_STATISTICS_EVENT = {
  snapshot: 'typing-statistics-snapshot',
  command: 'typing-statistics-command',
  request: 'typing-statistics-request',
  open: 'open-typing-statistics',
} as const

export type TypingStatisticsCommand
  = | { type: 'set-enabled', value: boolean }
    | { type: 'set-overlay-visible', value: boolean }
    | { type: 'reset' }

const isMainWindow = getCurrentWebviewWindow().label === 'main'
const unlisteners: UnlistenFn[] = []

let initialized = false
let runtime: TypingStatisticsRuntime | undefined

function applySnapshot(snapshot: TypingStatisticsSnapshot) {
  const store = useStatisticsStore()

  store.$patch(snapshot)
}

async function publishSnapshot() {
  if (!runtime) return

  const snapshot = runtime.snapshot()

  applySnapshot(snapshot)
  await emit(TYPING_STATISTICS_EVENT.snapshot, snapshot)
}

async function applyCommand(command: TypingStatisticsCommand) {
  if (!runtime) return

  switch (command.type) {
    case 'set-enabled':
      runtime.setEnabled(command.value)
      break
    case 'set-overlay-visible':
      runtime.setOverlayVisible(command.value)
      break
    case 'reset':
      runtime.reset()
      break
  }

  await publishSnapshot()
}

export async function initializeTypingStatistics() {
  if (initialized) return

  initialized = true

  if (isMainWindow) {
    const store = useStatisticsStore()

    runtime = new TypingStatisticsRuntime({
      totalCount: store.totalCount,
      enabled: store.enabled,
      overlayVisible: store.overlayVisible,
    })

    unlisteners.push(
      await listen<TypingStatisticsCommand>(TYPING_STATISTICS_EVENT.command, ({ payload }) => {
        void applyCommand(payload)
      }),
      await listen(TYPING_STATISTICS_EVENT.request, () => {
        void publishSnapshot()
      }),
    )

    setInterval(() => void publishSnapshot(), 1_000)
    await publishSnapshot()
    return
  }

  unlisteners.push(
    await listen<TypingStatisticsSnapshot>(TYPING_STATISTICS_EVENT.snapshot, ({ payload }) => {
      applySnapshot(payload)
    }),
  )
  await emit(TYPING_STATISTICS_EVENT.request)
}

export function handleTypingStatisticsPress(key: string) {
  if (!isMainWindow || !runtime?.press(key)) return

  void publishSnapshot()
}

export function handleTypingStatisticsRelease(key: string) {
  if (!isMainWindow) return

  runtime?.release(key)
}

async function sendCommand(command: TypingStatisticsCommand) {
  if (isMainWindow) {
    await applyCommand(command)
    return
  }

  await emit(TYPING_STATISTICS_EVENT.command, command)
}

export function useTypingStatistics() {
  return {
    initialize: initializeTypingStatistics,
    setEnabled: (value: boolean) => sendCommand({ type: 'set-enabled', value }),
    setOverlayVisible: (value: boolean) => sendCommand({ type: 'set-overlay-visible', value }),
    reset: () => sendCommand({ type: 'reset' }),
  }
}
