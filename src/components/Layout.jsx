import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AnnouncementBar from './AnnouncementBar'
import Backdrop, { BackdropPattern } from './Backdrop'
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

// Set to true to show the "under development" bar. While it is off, there is no
// bar and the desktop navbar hides on scroll down and returns on scroll up.
const SHOW_ANNOUNCEMENT = false

export default function Layout() {
  return (
    // svh, so on phones the footer clears the browser's own toolbars.
    <div className="relative flex min-h-svh flex-col">
      <ScrollToTop />
      <Backdrop />
      {SHOW_ANNOUNCEMENT ? (
        <>
          <AnnouncementBar />
          <div className="h-9" aria-hidden="true" />
        </>
      ) : null}
      <Navbar stickyOffset={SHOW_ANNOUNCEMENT ? 36 : 0} hideOnScroll={!SHOW_ANNOUNCEMENT} />
      {/* The space above the footer is padding here, so the pattern fills it. */}
      <main className="relative flex flex-1 flex-col pb-5 sm:pb-6">
        <BackdropPattern />
        <Outlet />
      </main>
      <Footer />
      <CursorHint />
    </div>
  )
}
