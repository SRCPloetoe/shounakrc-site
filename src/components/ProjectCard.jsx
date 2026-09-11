import Carousel from './Carousel'
import Icon from './Icon'

/**
 * Grid card: an image carousel, title, one-line blurb, a paper link if
 * the work is published, and a "Learn more" trigger that opens the full modal.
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

        <button
          type="button"
          onClick={() => onOpen(project)}
          className="mt-auto self-start pt-4 text-sm text-accent underline-offset-4 transition-colors duration-200 hover:underline"
        >
          Learn more
        </button>
      </div>
    </article>
  )
}
