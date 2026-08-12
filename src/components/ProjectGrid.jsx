import { useState } from 'react'
import ProjectCard from './ProjectCard'
import ProjectModal from './ProjectModal'
import Reveal from './Reveal'

/** 3 columns on desktop, 2 on tablet, 1 on phones. */
export default function ProjectGrid({ projects }) {
  const [active, setActive] = useState(null)

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <Reveal key={project.slug} delay={(index % 3) * 80}>
            <ProjectCard project={project} onOpen={setActive} />
          </Reveal>
        ))}
      </div>

      <ProjectModal project={active} onClose={() => setActive(null)} />
    </>
  )
}
