import { useEffect, useRef } from 'react'
import Carousel from '../components/Carousel'
import Container from '../components/Container'
import Reveal from '../components/Reveal'
import { ActionCardAnchor, ActionCardButton, ActionCardLink } from '../components/ActionCard'
import { heroSlides, homeHints } from '../data/home'
import { site } from '../data/site'
import { postsByDate, upcomingPosts } from '../data/posts'
import useMediaQuery from '../hooks/useMediaQuery'
import { asset } from '../lib/asset'
import { peekCat } from '../lib/cat'
import { runDog } from '../lib/dog'

/** How often the cat peeks in when the page opens: 1 time in 10. */
const CAT_CHANCE = 0.1

export default function Home() {
  const latestPost = postsByDate[0]
  const hasUpcoming = upcomingPosts.length > 0
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const carouselRef = useRef(null)
  const railRef = useRef(null)

  // The returned cleanup takes the cat along when leaving the page.
  useEffect(() => (Math.random() < CAT_CHANCE ? peekCat() : undefined), [])

  // Match the desktop card rail's height to the carousel's rendered height
  // (DOM mutation, not React state, so this can't fight layout on resize).
  useEffect(() => {
    const carousel = carouselRef.current
    const rail = railRef.current
    if (!carousel || !rail) return

    const sync = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        rail.style.height = `${carousel.offsetHeight}px`
      } else {
        rail.style.height = ''
      }
    }

    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(carousel)
    window.addEventListener('resize', sync)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [])

  return (
    // Centered between the navbar and footer when there's room to spare. The top and
    // bottom padding differ to make the visible gaps equal: the name's line box adds a
    // few pixels above its letters, and <main> adds space above the footer.
    <Container className="my-auto pt-3.5 sm:pt-4 lg:pt-12 lg:pb-6.5">
      {/* @container, so the name can size itself to the page's content width. */}
      <section className="@container animate-fade-up">
        <h1 className="hero-name font-display font-bold tracking-tight text-ink">
          {site.name}
        </h1>
        <p className="hero-tagline mt-2 lg:mt-3 font-mono text-muted">
          {site.tagline}
        </p>
      </section>

      <div className="mt-5 lg:mt-12 lg:flex lg:items-start lg:gap-16">
        <Reveal delay={80} className="lg:w-[32rem] lg:shrink-0">
          <Carousel
            images={heroSlides}
            autoplay
            showCaptions
            showCounter
            compact
            captionLines={isDesktop ? 1 : 2}
            captionGap="mt-3"
            aspect="1/1"
            frameRef={carouselRef}
            randomStartMax={3}
            className="mx-auto max-w-sm sm:max-w-md lg:max-w-lg"
          />
        </Reveal>

        {/* Grid below the carousel on phones/tablets. It fades in on load rather than
            on scroll, so buttons at the bottom of a phone's screen aren't hidden. */}
        <div className="animate-fade-up mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 lg:hidden">
          <ActionCardLink to="/about" hint={homeHints.about} icon="user">
            About me
          </ActionCardLink>
          <ActionCardLink to="/research" hint={homeHints.research} icon="skill" variant="accent">
            My research
          </ActionCardLink>
          <ActionCardLink to="/projects" hint={homeHints.projects} icon="wrench" variant="accent">
            My projects
          </ActionCardLink>
          <ActionCardLink to="/blog" hint={homeHints.blog} icon="book">
            My posts
          </ActionCardLink>
          <ActionCardAnchor href={asset(site.cv)} icon="download">
            Download CV
          </ActionCardAnchor>
          <ActionCardLink to="/stats" hint={homeHints.stats} icon="chart">
            Stats
          </ActionCardLink>
          {/* Always the newest published post here, even if one is upcoming. */}
          {latestPost ? (
            <ActionCardLink
              to={`/blog/${latestPost.slug}`}
              hint={latestPost.title}
              icon="arrowRight"
              className="col-span-full"
            >
              Latest post
            </ActionCardLink>
          ) : null}
        </div>

        {/* Bigger card rail beside the carousel on desktop, height-matched to the carousel.
            The background's street is centered on it (lib/pointCloud.js). */}
        <div ref={railRef} data-road-center="" className="hidden lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:gap-3">
          <Reveal delay={140} className="flex-1">
            <ActionCardLink to="/about" hint={homeHints.about} icon="user" className="h-full">
              About me
            </ActionCardLink>
          </Reveal>
          <Reveal delay={180} className="flex-1">
            <ActionCardLink to="/research" hint={homeHints.research} icon="skill" variant="accent" className="h-full">
              My research
            </ActionCardLink>
          </Reveal>
          <Reveal delay={220} className="flex-1">
            <ActionCardLink to="/projects" hint={homeHints.projects} icon="wrench" variant="accent" className="h-full">
              My projects
            </ActionCardLink>
          </Reveal>
          <Reveal delay={260} className="flex-1">
            <ActionCardLink to="/blog" hint={homeHints.blog} icon="book" className="h-full">
              My posts
            </ActionCardLink>
          </Reveal>
          <Reveal delay={300} className="grid flex-1 grid-cols-2 gap-3">
            <ActionCardAnchor href={asset(site.cv)} icon="download" className="h-full">
              Download CV
            </ActionCardAnchor>
            <ActionCardLink to="/stats" hint={homeHints.stats} icon="chart" className="h-full">
              Stats
            </ActionCardLink>
          </Reveal>
          {/* An upcoming post counts as the newest. It has no page to open, so
              clicking sends a dog across the button instead. */}
          {hasUpcoming ? (
            <Reveal delay={340} className="flex-1">
              <ActionCardButton
                onClick={(event) => runDog(event.currentTarget)}
                hint={homeHints.upcomingPost}
                icon="arrowRight"
                className="h-full"
              >
                Latest post
              </ActionCardButton>
            </Reveal>
          ) : latestPost ? (
            <Reveal delay={340} className="flex-1">
              <ActionCardLink
                to={`/blog/${latestPost.slug}`}
                hint={latestPost.title}
                icon="arrowRight"
                className="h-full"
              >
                Latest post
              </ActionCardLink>
            </Reveal>
          ) : null}
        </div>
      </div>
    </Container>
  )
}
