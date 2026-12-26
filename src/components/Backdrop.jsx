import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import GridPattern from './GridPattern'
import useMediaQuery from '../hooks/useMediaQuery'
import { randomGlows } from '../lib/glows'
import { runPointCloud } from '../lib/pointCloud'
import { subscribeToTheme } from '../lib/theme'

function PointCloud() {
  const ref = useRef(null)
  useEffect(() => runPointCloud(ref.current, { subscribe: subscribeToTheme }), [])
  return <canvas ref={ref} className="backdrop-road absolute inset-x-0 top-0 h-[max(100lvh,60rem)] w-full" />
}

/**
 * Page background, mounted once in Layout: slow color glows everywhere, with a
 * lidar street over them on Home (desktop only, since the photo would hide it on
 * smaller screens) and a random grid on each visit to any other page. The styles are in index.css under "Backdrop".
 */
export default function Backdrop() {
  const { pathname } = useLocation()
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const isHome = pathname === '/'
  const [glows] = useState(randomGlows)

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-clip">
      <div className="backdrop-glows fixed inset-0 overflow-hidden">
        {glows.map((style, index) => (
          <div key={index} className="glow" style={style} />
        ))}
      </div>
      {isHome && isDesktop ? <PointCloud /> : null}
      {isHome ? null : <GridPattern key={pathname} />}
    </div>
  )
}
