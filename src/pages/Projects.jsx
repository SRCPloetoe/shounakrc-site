import Container from '../components/Container'
import ObfuscatedEmail from '../components/ObfuscatedEmail'
import ProjectGrid from '../components/ProjectGrid'
import Reveal from '../components/Reveal'
import RotatingText from '../components/RotatingText'
import { emails } from '../data/site'
import { projectTools, projects } from '../data/projects'

export default function Projects() {
  return (
    <Container className="pt-8 pb-4 sm:pt-12 sm:pb-6">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Projects
        </h1>
        <RotatingText prefix="I use" terms={projectTools} className="mt-4" />
      </header>

      <div className="mt-8">
        <ProjectGrid projects={projects.filter((project) => project.visible)} />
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
