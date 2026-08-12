import { describe, expect, it } from 'vitest'

import { TypingStatisticsRuntime } from './runtime'

describe('typingStatisticsRuntime', () => {
  it('publishes count and CPM from valid physical presses', () => {
    const runtime = new TypingStatisticsRuntime({
      totalCount: 4,
      enabled: true,
      overlayVisible: true,
    })

    expect(runtime.press('KeyA', 1_000)).toBe(true)
    expect(runtime.press('KeyA', 1_100)).toBe(false)
    expect(runtime.snapshot(1_100)).toEqual({
      totalCount: 5,
      cpm: 1,
      enabled: true,
      overlayVisible: true,
    })
  })

  it('clears transient state when disabled and resumes from the next press', () => {
    const runtime = new TypingStatisticsRuntime({
      totalCount: 4,
      enabled: true,
      overlayVisible: true,
    })

    runtime.press('KeyA', 1_000)
    runtime.setEnabled(false)

    expect(runtime.press('KeyB', 2_000)).toBe(false)
    expect(runtime.snapshot(2_000)).toMatchObject({ totalCount: 5, cpm: 0, enabled: false })

    runtime.setEnabled(true)
    expect(runtime.press('KeyA', 3_000)).toBe(true)
    expect(runtime.snapshot(3_000)).toMatchObject({ totalCount: 6, cpm: 1, enabled: true })
  })

  it('resets total and rolling CPM together', () => {
    const runtime = new TypingStatisticsRuntime({
      totalCount: 9,
      enabled: true,
      overlayVisible: false,
    })

    runtime.press('Return', 1_000)
    runtime.reset()

    expect(runtime.snapshot(1_000)).toEqual({
      totalCount: 0,
      cpm: 0,
      enabled: true,
      overlayVisible: false,
    })
  })

  it('includes overlay visibility changes in the authoritative snapshot', () => {
    const runtime = new TypingStatisticsRuntime({
      totalCount: 2,
      enabled: true,
      overlayVisible: true,
    })

    runtime.setOverlayVisible(false)

    expect(runtime.snapshot()).toMatchObject({ overlayVisible: false })
  })
})
