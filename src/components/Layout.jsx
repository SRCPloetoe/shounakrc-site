import { useEffect } from 'react'
import { Outlet, useLocation, useMatch } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AnnouncementBar from './AnnouncementBar'
import Backdrop, { BackdropPattern } from './Backdrop'
import CursorHint from './CursorHint'
import { getPost } from '../data/posts'

/** Resets scroll on navigation, but leaves in-page #anchor jumps alone. */
function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) return
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

// Set to true to show the "under development" bar on every page.
const SHOW_ANNOUNCEMENT = false

/** What the bar at the top says, if there should be one. */
function useAnnouncement() {
  const slug = useMatch('/blog/:slug')?.params.slug
  if (slug && getPost(slug)?.preview) return "This is a preview article that's still being created."
  if (SHOW_ANNOUNCEMENT) return 'New site under development! Some pages and content may be incomplete.'
  return null
}

export default function Layout() {
  const announcement = useAnnouncement()

  return (
    // svh, so on phones the footer clears the browser's own toolbars.
    // --bar is the announcement bar's height, for what has to sit below it.
    <div
      className="relative flex min-h-svh flex-col"
      style={{ '--bar': announcement ? '2.25rem' : '0px' }}
    >
      <ScrollToTop />
      <Backdrop />
      {announcement ? (
        <>
          <AnnouncementBar>{announcement}</AnnouncementBar>
          <div className="h-9" aria-hidden="true" />
        </>
      ) : null}
      <Navbar stickyOffset={announcement ? 36 : 0} />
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
