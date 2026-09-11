import { useEffect, useRef } from 'react'
import Carousel from './Carousel'
import Icon from './Icon'
import SkillTag from './SkillTag'
import useLockBodyScroll from '../hooks/useLockBodyScroll'

function MetaBlock({ label, children }) {
  if (!children) return null
  return (
    <div>
      <h3 className="font-mono text-[11px] tracking-wider text-faint uppercase">{label}</h3>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  )
}

/**
 * Full project view. Wide left panel (carousel + scrollable write-up) and a
 * narrow right rail of metadata; the two stack on mobile.
 */
export default function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)
  const open = Boolean(project)

  useLockBodyScroll(open)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!project) return null

  const body = Array.isArray(project.body) ? project.body : [project.body].filter(Boolean)

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-x-hidden overflow-y-auto bg-ground/80 p-4 backdrop-blur-sm sm:p-8"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        className="animate-fade-up my-auto w-full max-w-5xl rounded-sm border border-edge bg-panel shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-edge px-5 py-4 sm:px-6">
          <div>
            <h2
              id="project-modal-title"
              className="font-display text-lg font-semibold text-ink sm:text-xl"
            >
              {project.title}
            </h2>
            {project.subtitle ? (
              <p className="mt-1 text-sm text-muted">{project.subtitle}</p>
            ) : null}
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="-mr-1 shrink-0 rounded-sm p-1.5 text-muted transition-colors duration-200 hover:text-accent"
          >
            <Icon name="close" className="h-5 w-5" title="Close" />
          </button>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
          {/* Left: images + write-up */}
          <div className="min-w-0">
            <Carousel
              images={project.images ?? []}
              showCaptions
              showCounter
              showDots={false}
              className="mb-5"
            />

            {/* The write-up gets its own scroll area only on desktop, where the
                modal height is capped. On phones it flows and the whole
                overlay scrolls, avoiding a scrollbar inside a scrollbar. */}
            <div className="lg:max-h-[45vh] lg:overflow-y-auto lg:pr-2">
              <div className="prose-site text-[0.95rem]">
                {body.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Right: metadata rail */}
          <div className="flex min-w-0 flex-col gap-6 lg:border-l lg:border-edge lg:pl-6">
            {project.dateRange ? <MetaBlock label="When">{project.dateRange}</MetaBlock> : null}

            <MetaBlock label="Where">
              {project.location ? <p>{project.location}</p> : null}
              {project.lab ? <p className="text-faint">{project.lab}</p> : null}
            </MetaBlock>

            <MetaBlock label="Collaborators">
              {project.collaborators?.length ? (
                <ul className="space-y-1">
                  {project.collaborators.map((person) => (
                    <li key={person}>{person}</li>
                  ))}
                </ul>
              ) : null}
            </MetaBlock>

            <MetaBlock label="Links">
              {project.links?.length ? (
                <ul className="space-y-2">
                  {project.links.map((link) => (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-accent underline-offset-4 hover:underline"
                      >
                        <Icon name={link.icon ?? 'external'} className="h-4 w-4" />
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </MetaBlock>

            <MetaBlock label="Skills">
              {project.skills?.length ? (
                <ul className="flex flex-wrap gap-1.5">
                  {project.skills.map((skill) => (
                    <SkillTag key={skill} label={skill} />
                  ))}
                </ul>
              ) : null}
            </MetaBlock>
          </div>
        </div>
      </div>
    </div>
  )
}
