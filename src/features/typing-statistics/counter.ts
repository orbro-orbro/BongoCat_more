const COUNTABLE_KEYS = new Set([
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
])

const CPM_WINDOW_MS = 60_000

export function isCountableKey(key: string) {
  return /^Key[A-Z]$/.test(key)
    || /^Num\d$/.test(key)
    || /^Kp\d$/.test(key)
    || COUNTABLE_KEYS.has(key)
}

export class TypingStatisticsCounter {
  totalCount: number

  private readonly pressedKeys = new Set<string>()
  private readonly timestamps: number[] = []

  constructor(initialTotal = 0) {
    this.totalCount = initialTotal
  }

  press(key: string, now = Date.now()) {
    if (!isCountableKey(key) || this.pressedKeys.has(key)) return false

    this.pressedKeys.add(key)

    if (this.totalCount < Number.MAX_SAFE_INTEGER) {
      this.totalCount += 1
    }

    this.timestamps.push(now)

    return true
  }

  release(key: string) {
    this.pressedKeys.delete(key)
  }

  getCpm(now = Date.now()) {
    const cutoff = now - CPM_WINDOW_MS

    while (this.timestamps.length > 0 && this.timestamps[0] < cutoff) {
      this.timestamps.shift()
    }

    return this.timestamps.length
  }

  pause() {
    this.pressedKeys.clear()
    this.timestamps.length = 0
  }

  reset() {
    this.totalCount = 0
    this.pause()
  }
}
