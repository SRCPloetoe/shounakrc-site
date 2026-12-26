import { useId, useState } from 'react'
import Carousel from './Carousel'
import Collapse from './Collapse'
import Icon from './Icon'
import MetaBlock from './MetaBlock'
import ProjectLinks from './ProjectLinks'
import SkillTag from './SkillTag'

/**
 * Full-width research card for desktop: images beside a summary, with the
 * write-up and remaining details folding out underneath. Smaller screens use
 * ProjectCard and its popup instead (see Research.jsx).
 */
export default function ResearchCard({ project }) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const body = [project.body].flat().filter(Boolean)

  return (
    <article className="rounded-sm border border-edge bg-panel p-6 transition-colors duration-300 hover:border-edge-strong">
      {/* items-start, so the caption opening on the left never moves the button. */}
      <div className="grid grid-cols-2 items-start gap-8">
        <Carousel
          images={project.images ?? []}
          aspect="16/9"
          showCaptions
          captionsOpen={open}
          showCounter
        />

        <div className="min-w-0">
          <h2 className="font-display text-xl leading-snug font-semibold text-ink">
            {project.title}
          </h2>
          <p className="mt-2 font-mono text-xs text-faint">
            {[project.dateRange, project.institution, project.location].filter(Boolean).join(' · ')}
          </p>

          <p className="mt-4 leading-relaxed text-muted">{project.blurb}</p>

          <div className="mt-5 grid grid-cols-2 gap-6">
            {project.conference ? (
              <MetaBlock label="Conference">
                <p className="font-semibold text-ink">{project.conference.name}</p>
                <p>{project.conference.detail}</p>
              </MetaBlock>
            ) : project.subtitle ? (
              <MetaBlock label="Status">{project.subtitle}</MetaBlock>
            ) : null}

            {project.collaborators?.length ? (
              <MetaBlock label="Collaborators">
                <ul>
                  {project.collaborators.map((person) => (
                    <li key={person}>{person}</li>
                  ))}
                </ul>
              </MetaBlock>
            ) : null}
          </div>

          <div className="mt-6 flex items-center gap-6">
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls={detailsId}
              className="inline-flex items-center gap-2 rounded-sm border border-accent bg-cta px-4 py-2 font-display text-sm font-semibold text-cta-ink transition-colors duration-200 hover:bg-cta-hover"
            >
              {open ? 'Show less' : 'Learn more'}
              <Icon
                name="chevronRight"
                className={`h-3.5 w-3.5 transition-transform duration-300 ${open ? '-rotate-90' : 'rotate-90'}`}
              />
            </button>

            {project.paper ? (
              <a
                href={project.paper.href}
                target="_blank"
                rel="noreferrer"
                className="link inline-flex items-center gap-2 text-sm"
              >
                <Icon name="document" className="h-4 w-4" />
                {project.paper.label ?? 'Read the paper'}
              </a>
            ) : null}
          </div>
        </div>
      </div>

      <Collapse open={open} id={detailsId}>
        <div className="mt-6 grid grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] gap-8 border-t border-edge pt-6">
          <div className="prose-site text-[0.95rem]">
            {body.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="flex min-w-0 flex-col gap-6 border-l border-edge pl-8">
            <MetaBlock label="Lab">{project.lab}</MetaBlock>
            {project.links?.length ? (
              <MetaBlock label="Links">
                <ProjectLinks links={project.links} />
              </MetaBlock>
            ) : null}
            {project.skills?.length ? (
              <MetaBlock label="Skills">
                <ul className="flex flex-wrap gap-1.5">
                  {project.skills.map((skill) => (
                    <SkillTag key={skill} label={skill} />
                  ))}
                </ul>
              </MetaBlock>
            ) : null}
          </div>
        </div>
      </Collapse>
    </article>
  )
}
