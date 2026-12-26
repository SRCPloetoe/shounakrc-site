import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AnnouncementBar from './AnnouncementBar'
import Backdrop from './Backdrop'
import CursorHint from './CursorHint'

/** Resets scroll on navigation, but leaves in-page #anchor jumps alone. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

// Flip to false when the site is out of development — this both drops the
// bar and switches the navbar to hide-on-scroll-down / show-on-scroll-up.
const SHOW_ANNOUNCEMENT = true

export default function Layout() {
  return (
    <div className="relative flex min-h-screen flex-col">
      <ScrollToTop />
      <Backdrop />
      {SHOW_ANNOUNCEMENT ? (
        <>
          <AnnouncementBar />
          <div className="h-9" aria-hidden="true" />
        </>
      ) : null}
      <Navbar stickyOffset={SHOW_ANNOUNCEMENT ? 36 : 0} hideOnScroll={!SHOW_ANNOUNCEMENT} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CursorHint />
    </div>
  )
}
