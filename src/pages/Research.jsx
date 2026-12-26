import Container from '../components/Container'
import ObfuscatedEmail from '../components/ObfuscatedEmail'
import ProjectGrid from '../components/ProjectGrid'
import Reveal from '../components/Reveal'
import RotatingText from '../components/RotatingText'
import { emails } from '../data/site'
import { researchInterests, researchProjects } from '../data/research'

export default function Research() {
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
        <ProjectGrid projects={researchProjects.filter((project) => project.visible)} />
      </div>

      <Reveal as="section" className="mt-14 border-t border-edge pt-8">
        <h2 className="font-display text-xl font-semibold text-ink">Reach out</h2>

        <p className="mt-3 max-w-2xl leading-relaxed text-muted">
          If something here overlaps with what you're interested in or if you have questions about my work, feel free to email me.
        </p>

        <p className="mt-4 text-sm text-muted">
          <ObfuscatedEmail {...emails.school} className="text-gradient-accent" />
        </p>
      </Reveal>
    </Container>
  )
}
