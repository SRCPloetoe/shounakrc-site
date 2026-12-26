import { useEffect, useRef } from 'react'
import Carousel from '../components/Carousel'
import Container from '../components/Container'
import Reveal from '../components/Reveal'
import { ButtonAnchor, ButtonLink } from '../components/Button'
import { ActionCardAnchor, ActionCardButton, ActionCardLink } from '../components/ActionCard'
import { heroSlides, homeHints } from '../data/home'
import { site } from '../data/site'
import { postsByDate, upcomingPosts } from '../data/posts'
import { asset } from '../lib/asset'
import { peekCat } from '../lib/cat'
import { runDog } from '../lib/dog'

/** How often the cat peeks in when the page opens: 1 time in 10. */
const CAT_CHANCE = 0.1

export default function Home() {
  const latestPost = postsByDate[0]
  const hasUpcoming = upcomingPosts.length > 0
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
    <Container className="pt-8 pb-6 sm:pt-12 sm:pb-8">
      <section className="animate-fade-up">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          {site.name}
        </h1>
        <p className="mt-3 font-mono text-base text-muted sm:text-lg">
          {site.tagline}
        </p>
      </section>

      <div className="mt-12 lg:flex lg:items-start lg:gap-16">
        <Reveal delay={80} className="lg:w-[32rem] lg:shrink-0">
          <Carousel
            images={heroSlides}
            autoplay
            showCaptions
            showCounter
            aspect="1/1"
            frameRef={carouselRef}
            randomStartMax={3}
            className="mx-auto max-w-sm sm:max-w-md lg:max-w-lg"
          />
        </Reveal>

        {/* Compact row below the carousel on phones/tablets. */}
        <div className="mt-12 flex flex-wrap gap-3 lg:hidden">
          <Reveal delay={140}>
            <ButtonLink to="/about" hint={homeHints.about}>About me</ButtonLink>
          </Reveal>
          <Reveal delay={180}>
            <ButtonLink to="/research" hint={homeHints.research} variant="accent">
              My research
            </ButtonLink>
          </Reveal>
          <Reveal delay={220}>
            <ButtonLink to="/projects" hint={homeHints.projects}>My projects</ButtonLink>
          </Reveal>
          <Reveal delay={260}>
            <ButtonLink to="/blog" hint={homeHints.blog}>My posts</ButtonLink>
          </Reveal>
          <Reveal delay={300}>
            <ButtonAnchor href={asset(site.cv)} icon="download">
              Download CV
            </ButtonAnchor>
          </Reveal>
          <Reveal delay={340}>
            <ButtonLink to="/stats" hint={homeHints.stats} icon="chart">
              Stats
            </ButtonLink>
          </Reveal>
          {/* Always the newest published post here, even if one is upcoming. */}
          {latestPost ? (
            <Reveal delay={380}>
              <ButtonLink to={`/blog/${latestPost.slug}`} hint={latestPost.title}>
                Latest post
              </ButtonLink>
            </Reveal>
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
