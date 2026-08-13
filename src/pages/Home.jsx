import Carousel from '../components/Carousel'
import Container from '../components/Container'
import Reveal from '../components/Reveal'
import { ButtonAnchor, ButtonLink } from '../components/Button'
import { heroSlides } from '../data/home'
import { site } from '../data/site'
import { asset } from '../lib/asset'

export default function Home() {
  return (
    <Container className="pt-8 pb-6 sm:pt-12 sm:pb-8">
      <section className="animate-fade-up">
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          {site.name}
        </h1>
        <p className="mt-3 text-lg text-muted sm:text-xl">
          {site.tagline}
        </p>
      </section>

      <Reveal className="mt-12" delay={80}>
        <Carousel
          images={heroSlides}
          autoplay
          showCaptions
          showCounter
          className="mx-auto max-w-3xl"
        />
      </Reveal>

      <Reveal className="mt-12 flex flex-wrap gap-3" delay={140}>
        <ButtonLink to="/research" variant="accent">
          My research
        </ButtonLink>
        <ButtonLink to="/projects">My projects</ButtonLink>
        <ButtonAnchor href={asset(site.cv)} icon="download">
          Download CV
        </ButtonAnchor>
        <ButtonLink to="/about">About me</ButtonLink>
        <ButtonLink to="/blog">My posts</ButtonLink>
      </Reveal>
    </Container>
  )
}
