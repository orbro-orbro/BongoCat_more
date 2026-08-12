import { describe, expect, it } from 'vitest'

import { isCountableKey, TypingStatisticsCounter } from './counter'

describe('isCountableKey', () => {
  it.each([
    'KeyA',
    'KeyZ',
    'Num0',
    'Num9',
    'Space',
    'Return',
    'BackQuote',
    'Minus',
    'Equal',
    'LeftBracket',
    'RightBracket',
    'BackSlash',
    'SemiColon',
    'Quote',
    'Comma',
    'Dot',
    'Slash',
    'Kp0',
    'Kp9',
    'KpPlus',
    'KpMinus',
    'KpMultiply',
    'KpDivide',
    'KpDecimal',
    'KpReturn',
    'KpEqual',
    'KpComma',
    'IntlBackslash',
    'IntlRo',
  ])('counts text-producing key %s', (key) => {
    expect(isCountableKey(key)).toBe(true)
  })

  it.each([
    'ShiftLeft',
    'ControlLeft',
    'Alt',
    'MetaLeft',
    'Backspace',
    'Tab',
    'Escape',
    'UpArrow',
    'DownArrow',
    'LeftArrow',
    'RightArrow',
    'F1',
    'F12',
  ])('ignores control key %s', (key) => {
    expect(isCountableKey(key)).toBe(false)
  })
})

describe('typingStatisticsCounter', () => {
  it('counts one physical press only once until release', () => {
    const counter = new TypingStatisticsCounter()

    expect(counter.press('KeyA', 1_000)).toBe(true)
    expect(counter.press('KeyA', 1_100)).toBe(false)
    expect(counter.totalCount).toBe(1)

    counter.release('KeyA')
    expect(counter.press('KeyA', 1_200)).toBe(true)
    expect(counter.totalCount).toBe(2)
  })

  it('counts different simultaneously pressed keys separately', () => {
    const counter = new TypingStatisticsCounter()

    counter.press('KeyA', 1_000)
    counter.press('KeyB', 1_010)

    expect(counter.totalCount).toBe(2)
  })

  it('does not count ignored keys', () => {
    const counter = new TypingStatisticsCounter()

    expect(counter.press('ShiftLeft', 1_000)).toBe(false)
    expect(counter.totalCount).toBe(0)
    expect(counter.getCpm(1_000)).toBe(0)
  })

  it('uses an exact rolling 60-second CPM window', () => {
    const counter = new TypingStatisticsCounter()

    counter.press('KeyA', 1_000)
    counter.release('KeyA')
    counter.press('KeyA', 60_999)

    expect(counter.getCpm(60_999)).toBe(2)
    expect(counter.getCpm(61_001)).toBe(1)
  })

  it('pauses without losing the accumulated total', () => {
    const counter = new TypingStatisticsCounter(8)

    counter.press('KeyA', 1_000)
    counter.pause()

    expect(counter.totalCount).toBe(9)
    expect(counter.getCpm(1_000)).toBe(0)
  })

  it('resets both accumulated total and CPM', () => {
    const counter = new TypingStatisticsCounter(8)

    counter.press('KeyA', 1_000)
    counter.reset()

    expect(counter.totalCount).toBe(0)
    expect(counter.getCpm(1_000)).toBe(0)
  })
})
