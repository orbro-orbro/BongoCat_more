import { TypingStatisticsCounter } from './counter'

export interface TypingStatisticsSettings {
  totalCount: number
  enabled: boolean
  overlayVisible: boolean
}

export interface TypingStatisticsSnapshot extends TypingStatisticsSettings {
  cpm: number
}

export class TypingStatisticsRuntime {
  private readonly counter: TypingStatisticsCounter
  private enabled: boolean
  private overlayVisible: boolean

  constructor(settings: TypingStatisticsSettings) {
    this.counter = new TypingStatisticsCounter(settings.totalCount)
    this.enabled = settings.enabled
    this.overlayVisible = settings.overlayVisible
  }

  press(key: string, now = Date.now()) {
    return this.enabled && this.counter.press(key, now)
  }

  release(key: string) {
    this.counter.release(key)
  }

  setEnabled(value: boolean) {
    if (this.enabled === value) return

    this.enabled = value
    this.counter.pause()
  }

  setOverlayVisible(value: boolean) {
    this.overlayVisible = value
  }

  reset() {
    this.counter.reset()
  }

  snapshot(now = Date.now()): TypingStatisticsSnapshot {
    return {
      totalCount: this.counter.totalCount,
      cpm: this.enabled ? this.counter.getCpm(now) : 0,
      enabled: this.enabled,
      overlayVisible: this.overlayVisible,
    }
  }
}
