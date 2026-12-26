import Carousel from './Carousel'
import Icon from './Icon'

/**
 * Grid card: an image carousel, title, one-line blurb, a paper link if
 * the work is published, the conference if there is one, and a "Learn more" button that opens the full modal.
 */
export default function ProjectCard({ project, onOpen }) {
  const cardImages = project.cardImages ?? project.images ?? []

  return (
    <article className="flex h-full flex-col rounded-sm border border-edge bg-panel p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-edge-strong">
      <Carousel images={cardImages} showDots showArrows className="mb-4" />

      <div className="flex flex-1 flex-col px-1 pb-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base leading-snug font-semibold text-ink">
            {project.title}
          </h3>

          {project.paper ? (
            <a
              href={project.paper.href}
              target="_blank"
              rel="noreferrer"
              className="mt-0.5 shrink-0 text-faint transition-colors duration-200 hover:text-accent"
            >
              <Icon
                name="document"
                className="h-[18px] w-[18px]"
                title={project.paper.label ?? 'Read the paper'}
              />
            </a>
          ) : null}
        </div>

        {project.dateRange || project.institution ? (
          <p className="mt-1 font-mono text-[11px] text-faint">
            {[project.dateRange, project.institution].filter(Boolean).join(' · ')}
          </p>
        ) : null}

        <p className="mt-2 text-sm leading-relaxed text-muted">{project.blurb}</p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          {project.conference ? (
            <div className="min-w-0 border-l-2 border-accent pl-3">
              <h4 className="font-mono text-[11px] tracking-wider text-faint uppercase">
                Conference
              </h4>
              <p className="mt-1 text-sm leading-snug font-semibold text-ink">
                {project.conference.name}
              </p>
              <p className="text-xs leading-snug text-muted">{project.conference.detail}</p>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => onOpen(project)}
            className="ml-auto shrink-0 rounded-sm border border-accent bg-cta px-4 py-2 font-display text-sm font-semibold text-cta-ink transition-colors duration-200 hover:bg-cta-hover"
          >
            Learn more
          </button>
        </div>
      </div>
    </article>
  )
}
