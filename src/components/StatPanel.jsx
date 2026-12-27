import { useMemo, useState } from 'react'
import HoursChart from './HoursChart'
import Reveal from './Reveal'
import {
  AVERAGE_SPAN,
  formatDate,
  formatHours,
  hoursColor,
  summarize,
  withTrailingAverage,
} from '../lib/stats'

/** Min-to-max whisker, Q1-to-Q3 box, median tick. The numbers sit below it. */
function BoxPlot({ summary, scale }) {
  const span = summary.max - summary.min || 1
  const at = (value) => `${((value - summary.min) / span) * 100}%`

  return (
    <div className="relative h-6" aria-hidden="true">
      <div className="absolute inset-x-0 top-1/2 h-px bg-edge-strong" />
      <div className="absolute inset-y-1.5 left-0 w-px bg-edge-strong" />
      <div className="absolute inset-y-1.5 right-0 w-px bg-edge-strong" />
      <div
        className="absolute inset-y-0 rounded-sm bg-edge-strong"
        style={{ left: at(summary.q1), right: `calc(100% - ${at(summary.q3)})` }}
      />
      <div
        className="absolute inset-y-0 w-0.5 -translate-x-1/2"
        style={{ left: at(summary.median), background: hoursColor(summary.median, scale) }}
      />
    </div>
  )
}

function Tile({ label, value, large = false }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`mt-1 font-semibold text-ink ${large ? 'text-2xl' : 'text-sm'}`}>{value}</dd>
    </div>
  )
}

/** Row of toggle buttons for picking a number of days. */
function DayPicker({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex gap-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={`rounded-sm border px-2.5 py-1 font-mono text-xs transition-colors duration-200 ${
            option === value
              ? 'border-accent text-ink'
              : 'border-edge text-muted hover:border-edge-strong hover:text-ink'
          }`}
        >
          {option}d
        </button>
      ))}
    </div>
  )
}

/** One metric: range picker, daily chart, and summary statistics. */
export default function StatPanel({
  title,
  blurb,
  windows,
  defaultWindow,
  averageSpans,
  scale,
  series,
  sample,
  note,
}) {
  const [range, setRange] = useState(defaultWindow)
  const [chosenSpan, setChosenSpan] = useState(AVERAGE_SPAN)

  const spanOptions = averageSpans?.[range]
  const span = spanOptions ? chosenSpan : AVERAGE_SPAN
  const smoothed = useMemo(() => withTrailingAverage(series, span), [series, span])

  const days = smoothed.slice(-range)
  const summary = summarize(days)

  return (
    <Reveal as="section" className="mt-10 border-t border-edge pt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-ink">{title}</h2>
          <p className="mt-1 text-sm text-muted">{blurb}</p>
          {sample || note ? (
            <p className="mt-3 inline-block rounded-sm border border-accent px-3 py-1.5 text-sm text-ink">
              {sample
                ? 'This is sample data for the time being, until this site is fully integrated with my Notion database.'
                : note}
            </p>
          ) : null}
        </div>

        {/* Reversed on wide screens so the range buttons stay put when the
            average picker appears. */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:flex-row-reverse">
          <DayPicker label={`${title} range`} options={windows} value={range} onChange={setRange} />
          {spanOptions ? (
            <div className="flex items-center gap-2 text-xs text-muted">
              Rolling average
              <DayPicker
                label={`${title} trailing average`}
                options={spanOptions}
                value={span}
                onChange={setChosenSpan}
              />
            </div>
          ) : null}
        </div>
      </div>

      {summary ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_17rem] lg:gap-12">
          <div className="min-w-0">
            <HoursChart
              days={days}
              mean={summary.mean}
              label={`${title}: hours per day`}
              scale={scale}
              averageSpan={span}
            />

            <details className="mt-3 text-sm text-muted">
              <summary className="text-xs hover:text-ink">View as table</summary>
              <div className="mt-3 max-h-64 overflow-y-auto border border-edge">
                <table className="w-full text-left text-xs tabular-nums">
                  <thead className="sticky top-0 bg-panel text-ink">
                    <tr>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...days].reverse().map((day) => (
                      <tr key={day.date} className="border-t border-edge">
                        <td className="px-3 py-1.5">{formatDate(day.date, true)}</td>
                        <td className="px-3 py-1.5">
                          {day.hours === null ? 'Not logged' : formatHours(day.hours)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          <div>
            <dl className="grid grid-cols-2 gap-4">
              <Tile large label="Average" value={formatHours(summary.mean)} />
              <Tile large label="Std. deviation" value={formatHours(summary.deviation)} />
            </dl>

            <p className="mt-8 mb-3 text-xs text-muted">Distribution</p>
            <BoxPlot summary={summary} scale={scale} />
            <dl className="mt-4 grid grid-cols-3 gap-4">
              <Tile label="Q1" value={formatHours(summary.q1)} />
              <Tile label="Median" value={formatHours(summary.median)} />
              <Tile label="Q3" value={formatHours(summary.q3)} />
              <Tile label="Min" value={formatHours(summary.min)} />
              <Tile label="Max" value={formatHours(summary.max)} />
              <Tile label="Days logged" value={`${summary.count} of ${days.length}`} />
            </dl>
          </div>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Nothing logged in this range.</p>
      )}
    </Reveal>
  )
}
