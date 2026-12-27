import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import GridPattern from './GridPattern'
import useMediaQuery from '../hooks/useMediaQuery'
import { runDropLens } from '../lib/dropLens'
import { randomGlows } from '../lib/glows'
import { runPointCloud } from '../lib/pointCloud'
import { subscribeToTheme } from '../lib/theme'

function PointCloud() {
  const ref = useRef(null)
  useEffect(() => runPointCloud(ref.current, { subscribe: subscribeToTheme }), [])
  return <canvas ref={ref} className="backdrop-road absolute inset-x-0 top-0 h-[max(100lvh,60rem)] w-full" />
}

/** The drop of water under the mouse. It has to come right after the glows it bends. */
function DropLens() {
  const ref = useRef(null)
  useEffect(
    () => runDropLens(ref.current, ref.current.parentElement, { subscribe: subscribeToTheme }),
    [],
  )
  return (
    <canvas ref={ref} className="fixed top-0 left-0 opacity-0 transition-opacity duration-300" />
  )
}

const SHEETS = 5 // different arrangements of glows before they repeat down the page

const onScroll = (update) => {
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  return () => {
    window.removeEventListener('scroll', update)
    window.removeEventListener('resize', update)
  }
}

/**
 * Page background color, mounted once in Layout: slow glows behind everything
 * but the footer, which is solid. They scroll with the page, laid out in sheets
 * about a screen tall, of which only the ones near the screen exist at any time.
 * The styles are in index.css under "Backdrop".
 */
export default function Backdrop() {
  const [sheets] = useState(() => Array.from({ length: SHEETS }, randomGlows))
  const ref = useRef(null)
  // Which sheet the top of the screen is in.
  const current = useSyncExternalStore(
    onScroll,
    useCallback(
      () => Math.max(0, Math.floor(window.scrollY / (ref.current?.offsetHeight || window.innerHeight))),
      [],
    ),
  )
  // One more on either side of the two that can be on screen, for glows reaching in.
  const near = [current - 1, current, current + 1, current + 2].filter((sheet) => sheet >= 0)

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
      <div ref={ref} className="backdrop-glows">
        {near.map((sheet) => (
          <div key={sheet} className="absolute inset-x-0 h-full" style={{ top: `${sheet * 100}%` }}>
            {sheets[sheet % SHEETS].map((style, index) => (
              <div key={index} className="glow" style={style} />
            ))}
          </div>
        ))}
      </div>
      <DropLens />
      <div className="backdrop-shade" />
    </div>
  )
}

/**
 * The pattern over the glows: a lidar street on Home (desktop only, since the
 * photo would hide it on smaller screens) and a random grid on each visit to any
 * other page. Layout puts it inside <main>, so it stops where the footer starts;
 * it reaches up 65px to sit behind the navbar too.
 */
export function BackdropPattern() {
  const { pathname } = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isHome = pathname === '/'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-[65px] bottom-0 -z-10 overflow-clip"
    >
      {isHome && isDesktop ? <PointCloud /> : null}
      {isHome ? null : <GridPattern key={pathname} />}
    </div>
  )
}
