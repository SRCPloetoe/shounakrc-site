import { useState } from 'react'
import ComingSoonCard from './ComingSoonCard'
import OngoingCard from './OngoingCard'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import Reveal from './Reveal'
import useStagger from '../hooks/useStagger'

/** 3 columns on desktop, 2 on tablet, 1 on phones. */
export default function ProjectGrid({ projects }) {
  const [active, setActive] = useState(null)
  const stagger = useStagger(120)

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <Reveal key={project.slug} stagger={stagger}>
            {project.ongoing ? (
              <OngoingCard project={project} />
            ) : (
              <ProjectCard project={project} onOpen={setActive} />
            )}
          </Reveal>
        ))}

        <Reveal stagger={stagger}>
          <ComingSoonCard />
        </Reveal>
      </div>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </>
  )
}
