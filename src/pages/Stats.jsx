import { useEffect, useState } from 'react'
import Container from '../components/Container'
import StatPanel from '../components/StatPanel'
import { statSections } from '../data/stats'
import { asset } from '../lib/asset'
import { formatDate } from '../lib/stats'

export default function Stats() {
  const [data, setData] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetch(asset('/stats.json'), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`stats.json: ${response.status}`)
        return response.json()
      })
      .then(setData)
      .catch((error) => {
        if (error.name !== 'AbortError') setFailed(true)
      })

    return () => controller.abort()
  }, [])

  return (
    <Container className="pt-8 pb-14 sm:pt-12 sm:pb-20">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Stats
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">
          I keep a daily log of data from my life. Here's some of that data.
          {data ? ` (As of ${formatDate(data.sleep.at(-1).date, true)})` : null}
        </p>
      </header>

      {failed ? (
        <p className="mt-10 text-muted">The stats couldn&apos;t be loaded. Try refreshing.</p>
      ) : null}

      {data
        ? statSections.map(({ key, ...section }) => (
            <StatPanel
              key={key}
              {...section}
              series={data[key]}
              sample={data.sample?.includes(key)}
            />
          ))
        : null}
    </Container>
  )
}
