// Math and formatting for the Stats page. A series is a list of
// { date: 'YYYY-MM-DD', hours: number | null }, oldest first, one entry per
// calendar day; null means the day wasn't logged and is left out of every
// statistic (a real zero is kept).

/** Linear-interpolated quantile of an ascending array. */
function quantile(sorted, q) {
  const position = (sorted.length - 1) * q
  const low = Math.floor(position)
  const high = Math.ceil(position)
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low)
}

export function summarize(days) {
  const values = days
    .map((day) => day.hours)
    .filter((hours) => hours !== null)
    .sort((a, b) => a - b)
  if (values.length === 0) return null

  const mean = values.reduce((sum, value) => sum + value, 0) / values.length
  const squares = values.reduce((sum, value) => sum + (value - mean) ** 2, 0)

  return {
    count: values.length,
    mean,
    // Sample standard deviation; undefined for a single day.
    deviation: values.length > 1 ? Math.sqrt(squares / (values.length - 1)) : null,
    min: values[0],
    q1: quantile(values, 0.25),
    median: quantile(values, 0.5),
    q3: quantile(values, 0.75),
    max: values[values.length - 1],
  }
}

/** Default number of days in the trailing average drawn on the longer ranges. */
export const AVERAGE_SPAN = 5

/** Adds a trailing mean to each day. Run on the full series, before slicing. */
export function withTrailingAverage(days, span = AVERAGE_SPAN) {
  return days.map((day, index) => {
    const recent = days.slice(Math.max(0, index - span + 1), index + 1)
    return { ...day, average: summarize(recent)?.mean ?? null }
  })
}

/** Whole-hour axis ticks covering [min, max]. */
export function hourTicks(min, max) {
  const step = max - min > 8 ? 3 : max - min > 4 ? 2 : max - min > 2 ? 1 : 0.5
  const ticks = []
  for (let tick = Math.floor(min / step) * step; ; tick += step) {
    ticks.push(tick)
    if (tick >= max && ticks.length > 1) return ticks
  }
}

/**
 * Red (level 0) to green (level 1). Mixed in OKLCH so the middle passes through
 * amber; a plain RGB mix turns muddy brown.
 */
function levelColor(level) {
  return `color-mix(in oklch, var(--color-stat-high) ${(level * 100).toFixed(1)}%, var(--color-accent))`
}

/** Color for a number of hours, given a section's `scale` from data/stats.js. */
export function hoursColor(hours, scale) {
  const next = scale.findIndex((point) => hours <= point.hours)
  if (next === 0) return levelColor(scale[0].level)
  if (next === -1) return levelColor(scale[scale.length - 1].level)

  const from = scale[next - 1]
  const to = scale[next]
  const progress = (hours - from.hours) / (to.hours - from.hours)
  return levelColor(from.level + (to.level - from.level) * progress)
}

/**
 * Gradient stops between two hour values. Sampled, because CSS and SVG would
 * otherwise blend the end colors in RGB.
 */
export function gradientStops(from, to, scale, samples = 20) {
  return Array.from({ length: samples + 1 }, (_, index) => {
    const offset = index / samples
    return { offset, color: hoursColor(from + (to - from) * offset, scale) }
  })
}

/**
 * Which days get an x-axis date label, given the pixels available per day.
 * Past 30 days: the 1st of each month, or every 2nd/3rd/... month if tight.
 * 15-30 days: every 5 days back from the newest, or 10 if tight.
 * Shorter: every day, thinned to fit.
 */
export function dateLabelIndices(days, dayWidth) {
  const indices = days.map((_, index) => index)

  if (days.length > 30) {
    const step = [1, 2, 3, 6].find((months) => months * 30 * dayWidth >= 48) ?? 12
    return indices.filter((index) => {
      const [, month, day] = days[index].date.split('-').map(Number)
      return day === 1 && (month - 1) % step === 0
    })
  }

  const unit = days.length > 14 ? 5 : 1
  const step = unit * Math.max(1, Math.ceil(64 / (unit * dayWidth)))
  return indices.filter((index) => (days.length - 1 - index) % step === 0)
}

/** 7.4 -> "7h 24m" */
export function formatHours(hours) {
  if (hours === null || hours === undefined) return '–'
  const minutes = Math.round(hours * 60)
  const whole = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (whole === 0) return `${rest}m`
  return rest === 0 ? `${whole}h` : `${whole}h ${rest}m`
}

/** Dates are plain calendar days, so format in UTC to avoid shifting them. */
export function formatDate(date, withYear = false) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: withYear ? 'numeric' : undefined,
    timeZone: 'UTC',
  })
}
