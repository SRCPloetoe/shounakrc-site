import ComingSoonCard from '../components/ComingSoonCard'
import Container from '../components/Container'
import ObfuscatedEmail from '../components/ObfuscatedEmail'
import ProjectGrid from '../components/ProjectGrid'
import ResearchCard from '../components/ResearchCard'
import Reveal from '../components/Reveal'
import RotatingText from '../components/RotatingText'
import { emails } from '../data/site'
import { researchInterests, researchProjects } from '../data/research'
import useMediaQuery from '../hooks/useMediaQuery'
import useStagger from '../hooks/useStagger'

const visibleProjects = researchProjects.filter((project) => project.visible)

export default function Research() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const stagger = useStagger(160) // slower than ProjectGrid's, since these cards are large

  return (
    <Container className="pt-8 pb-4 sm:pt-12 sm:pb-6">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Research
        </h1>
        <RotatingText
          prefix={'I’m interested in'}
          terms={researchInterests}
          className="mt-4"
        />
      </header>

      <div className="mt-8">
        {isDesktop ? (
          <div className="space-y-6">
            {visibleProjects.map((project) => (
              <Reveal key={project.slug} stagger={stagger}>
                <ResearchCard project={project} />
              </Reveal>
            ))}
            <Reveal stagger={stagger}>
              <ComingSoonCard />
            </Reveal>
          </div>
        ) : (
          <ProjectGrid projects={visibleProjects} />
        )}
      </div>

      <Reveal as="section" className="mt-14 border-t border-edge pt-8">
        <h2 className="font-display text-xl font-semibold text-ink">Contact me</h2>

        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          If something here overlaps with your interests, if you want to collaborate, or if you have questions about my work, feel free to email me.
        </p>

        <p className="mt-4 text-sm text-muted">
          <ObfuscatedEmail {...emails.school} className="text-gradient-accent" />
        </p>
      </Reveal>
    </Container>
  )
}
