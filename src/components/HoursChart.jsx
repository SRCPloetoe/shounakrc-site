import { Fragment, useCallback, useId, useState } from 'react'
import {
  dateLabelIndices,
  formatDate,
  formatHours,
  gradientStops,
  hoursColor,
  hourTicks,
} from '../lib/stats'

const HEIGHT = 240
const MARGIN = { top: 14, right: 62, bottom: 28, left: 34 }
/** Ranges longer than this are drawn as a line with a trailing average. */
const MAX_BARS = 14

/** Line widths in px. Shorter ranges have room for heavier lines. */
function lineWidths(dayCount) {
  if (dayCount <= 30) return { average: 5, daily: 2 }
  if (dayCount <= 90) return { average: 3, daily: 1.25 }
  return { average: 2, daily: 1 }
}

function cssGradient(from, to, scale) {
  const colors = gradientStops(from, to, scale).map((stop) => stop.color)
  return `linear-gradient(to right, ${colors.join(', ')})`
}

/** Square at the baseline, slightly rounded at the data end. */
function barPath(x, y, width, height) {
  const r = Math.min(2, width / 2, height)
  return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`
}

/** Line path that breaks at missing days instead of bridging them. */
function linePath(days, field, x, y) {
  let pen = 'M'
  return days
    .map((day, index) => {
      if (day[field] === null) {
        pen = 'M'
        return ''
      }
      const segment = `${pen}${x(index)},${y(day[field])}`
      pen = 'L'
      return segment
    })
    .join('')
}

export default function HoursChart({ days, mean, label, scale, averageSpan }) {
  const [width, setWidth] = useState(0)
  const [active, setActive] = useState(null)
  const gradientId = useId()

  const measure = useCallback((node) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const scaleLow = scale[0].hours
  const scaleHigh = scale[scale.length - 1].hours

  const asLine = days.length > MAX_BARS
  const widths = lineWidths(days.length)
  const logged = days.filter((day) => day.hours !== null).map((day) => day.hours)
  // Bars must start at zero; a line may zoom in to show the variation.
  const ticks = hourTicks(asLine ? Math.min(...logged) : 0, Math.max(...logged))
  const low = ticks[0]
  const high = ticks[ticks.length - 1]

  const plotWidth = Math.max(0, width - MARGIN.left - MARGIN.right)
  const plotHeight = HEIGHT - MARGIN.top - MARGIN.bottom
  const band = plotWidth / days.length
  const x = (index) => MARGIN.left + band * (index + 0.5)
  const y = (hours) => MARGIN.top + plotHeight * (1 - (hours - low) / (high - low))
  const barWidth = Math.min(24, Math.max(1, band - 2))

  const activeDay = active === null ? null : days[active]

  const point = (event) => {
    const left = event.currentTarget.getBoundingClientRect().left
    const index = Math.floor((event.clientX - left - MARGIN.left) / band)
    setActive(Math.min(days.length - 1, Math.max(0, index)))
  }

  const step = (event) => {
    const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!offset) return
    event.preventDefault()
    setActive((index) =>
      Math.min(days.length - 1, Math.max(0, (index ?? days.length - 1) + offset)),
    )
  }

  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <li className="flex items-center gap-2">
          {scale.map((point, index) => (
            <Fragment key={point.hours}>
              {index > 0 ? (
                <span
                  className="h-2 w-12 rounded-xs"
                  style={{ background: cssGradient(scale[index - 1].hours, point.hours, scale) }}
                />
              ) : null}
              {point.hours}h
            </Fragment>
          ))}
        </li>
        {asLine ? (
          <>
            <li className="flex items-center gap-2">
              <span className="h-px w-4 bg-faint" />
              Daily
            </li>
            <li className="flex items-center gap-2">
              <span
                className="h-0.5 w-4"
                style={{ background: cssGradient(scaleLow, scaleHigh, scale) }}
              />
              {averageSpan}-day average
            </li>
          </>
        ) : null}
      </ul>

      <div ref={measure} className="relative" style={{ height: HEIGHT }}>
        {width > 0 ? (
          <svg
            width={width}
            height={HEIGHT}
            role="img"
            aria-label={`${label}, last ${days.length} days. Average ${formatHours(mean)}. Use the left and right arrow keys to read each day.`}
            tabIndex={0}
            className="block touch-pan-y"
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={(event) => event.pointerType === 'mouse' && setActive(null)}
            onKeyDown={step}
            onFocus={() => setActive((index) => index ?? days.length - 1)}
            onBlur={() => setActive(null)}
          >
            {/* Runs up the y-axis, so the line's color follows its value. */}
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1={0}
                x2={0}
                y1={y(scaleLow)}
                y2={y(scaleHigh)}
              >
                {gradientStops(scaleLow, scaleHigh, scale).map((stop) => (
                  <stop key={stop.offset} offset={stop.offset} style={{ stopColor: stop.color }} />
                ))}
              </linearGradient>
            </defs>

            {/* Transparent, so the whole plot catches the pointer. */}
            <rect width={width} height={HEIGHT} fill="transparent" />

            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={MARGIN.left}
                  x2={MARGIN.left + plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  className="stroke-edge"
                />
                <text
                  x={MARGIN.left - 8}
                  y={y(tick)}
                  dy="0.32em"
                  textAnchor="end"
                  className="fill-muted font-mono text-[11px]"
                >
                  {tick}h
                </text>
              </g>
            ))}

            {dateLabelIndices(days, band).map((index) => (
              <text
                key={days[index].date}
                x={x(index)}
                y={HEIGHT - 8}
                textAnchor="middle"
                className="fill-muted font-mono text-[11px]"
              >
                {formatDate(days[index].date)}
              </text>
            ))}

            {asLine ? (
              <>
                {activeDay ? (
                  <line
                    x1={x(active)}
                    x2={x(active)}
                    y1={MARGIN.top}
                    y2={MARGIN.top + plotHeight}
                    className="stroke-edge-strong"
                  />
                ) : null}
                <path
                  d={linePath(days, 'hours', x, y)}
                  fill="none"
                  strokeWidth={widths.daily}
                  strokeLinejoin="round"
                  className="stroke-faint"
                  strokeOpacity={0.6}
                />
              </>
            ) : (
              days.map((day, index) =>
                day.hours ? (
                  <path
                    key={day.date}
                    d={barPath(x(index) - barWidth / 2, y(day.hours), barWidth, y(0) - y(day.hours))}
                    style={{ fill: hoursColor(day.hours, scale) }}
                    fillOpacity={active === null || active === index ? 1 : 0.55}
                  />
                ) : null,
              )
            )}

            <line
              x1={MARGIN.left}
              x2={MARGIN.left + plotWidth}
              y1={y(mean)}
              y2={y(mean)}
              strokeWidth={1.5}
              strokeDasharray="6 4"
              className="stroke-muted"
            />
            <text className="fill-muted font-mono text-[11px]">
              <tspan x={MARGIN.left + plotWidth + 8} y={y(mean) - 3}>
                Avg
              </tspan>
              <tspan x={MARGIN.left + plotWidth + 8} y={y(mean) + 11}>
                {formatHours(mean)}
              </tspan>
            </text>

            {asLine ? (
              <path
                d={linePath(days, 'average', x, y)}
                fill="none"
                strokeWidth={widths.average}
                strokeLinejoin="round"
                strokeLinecap="round"
                stroke={`url(#${gradientId})`}
              />
            ) : null}

            {asLine && activeDay && activeDay.average !== null ? (
              <circle
                cx={x(active)}
                cy={y(activeDay.average)}
                r={widths.average + 2}
                strokeWidth={2}
                className="stroke-ground"
                style={{ fill: hoursColor(activeDay.average, scale) }}
              />
            ) : null}
          </svg>
        ) : null}

        {activeDay ? (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-sm border border-edge-strong bg-raised px-3 py-2 text-xs whitespace-nowrap"
            style={{ left: Math.min(width - 75, Math.max(75, x(active))) }}
          >
            <p className="text-muted">{formatDate(activeDay.date, true)}</p>
            <p className="mt-0.5 text-sm font-semibold text-ink">
              {activeDay.hours === null ? 'Not logged' : formatHours(activeDay.hours)}
            </p>
            {asLine ? (
              <p className="mt-0.5 text-muted">
                {averageSpan}-day avg {formatHours(activeDay.average)}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
