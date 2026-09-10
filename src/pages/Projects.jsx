import Collaborate from '../components/Collaborate'
import Container from '../components/Container'
import ProjectGrid from '../components/ProjectGrid'
import RotatingText from '../components/RotatingText'
import { projectTools, projects } from '../data/projects'

export default function Projects() {
  return (
    <Container className="py-14 sm:py-20">
      <header className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Projects
        </h1>
        <RotatingText prefix="I use" terms={projectTools} className="mt-4" />
      </header>

      <div className="mt-12">
        <ProjectGrid projects={projects.filter((project) => project.visible)} />
      </div>

      <Collaborate fields="hardware, simulation, and tooling" />
    </Container>
  )
}
