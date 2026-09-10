import Collaborate from '../components/Collaborate'
import Container from '../components/Container'
import ProjectGrid from '../components/ProjectGrid'
import RotatingText from '../components/RotatingText'
import { researchInterests, researchProjects } from '../data/research'

export default function Research() {
  return (
    <Container className="py-14 sm:py-20">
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

      <div className="mt-12">
        <ProjectGrid projects={researchProjects.filter((project) => project.visible)} />
      </div>

      <Collaborate fields="perception, sensor fusion, and autonomy" />
    </Container>
  )
}
