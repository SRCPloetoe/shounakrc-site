import { useEffect, useRef } from 'react'
import Carousel from '../components/Carousel'
import Container from '../components/Container'
import Reveal from '../components/Reveal'
import { ButtonAnchor, ButtonLink } from '../components/Button'
import { ActionCardAnchor, ActionCardLink } from '../components/ActionCard'
import { heroSlides } from '../data/home'
import { site } from '../data/site'
import { postsByDate } from '../data/posts'
import { asset } from '../lib/asset'

export default function Home() {
  const latestPost = postsByDate[0]
  const carouselRef = useRef(null)
  const railRef = useRef(null)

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

      <div className="mt-12 lg:flex lg:items-start lg:justify-center lg:gap-16">
        <Reveal delay={80} className="lg:shrink-0">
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
            <ButtonLink to="/research" variant="accent">
              My research
            </ButtonLink>
          </Reveal>
          <Reveal delay={180}>
            <ButtonLink to="/projects">My projects</ButtonLink>
          </Reveal>
          <Reveal delay={220}>
            <ButtonAnchor href={asset(site.cv)} icon="download">
              Download CV
            </ButtonAnchor>
          </Reveal>
          <Reveal delay={260}>
            <ButtonLink to="/about">About me</ButtonLink>
          </Reveal>
          <Reveal delay={300}>
            <ButtonLink to="/blog">My posts</ButtonLink>
          </Reveal>
        </div>

        {/* Bigger card rail beside the carousel on desktop, height-matched to the carousel. */}
        <div ref={railRef} className="hidden lg:flex lg:w-[28rem] lg:shrink-0 lg:flex-col lg:gap-3">
          <Reveal delay={140} className="flex-1">
            <ActionCardLink to="/about" icon="user" className="h-full">
              About me
            </ActionCardLink>
          </Reveal>
          <Reveal delay={180} className="flex-1">
            <ActionCardLink to="/research" icon="skill" variant="accent" className="h-full">
              My research
            </ActionCardLink>
          </Reveal>
          <Reveal delay={220} className="flex-1">
            <ActionCardLink to="/projects" icon="wrench" variant="accent" className="h-full">
              My projects
            </ActionCardLink>
          </Reveal>
          <Reveal delay={260} className="flex-1">
            <ActionCardLink to="/blog" icon="book" className="h-full">
              My posts
            </ActionCardLink>
          </Reveal>
          <Reveal delay={300} className="flex-1">
            <ActionCardAnchor href={asset(site.cv)} icon="download" className="h-full">
              Download CV
            </ActionCardAnchor>
          </Reveal>
          {latestPost ? (
            <Reveal delay={340} className="flex-1">
              <ActionCardLink
                to={`/blog/${latestPost.slug}`}
                icon="arrowRight"
                subtitle={latestPost.title}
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
