import ImageSlot from './ImageSlot'

/**
 * Grid card for a project that isn't finished: one blurred image, the
 * timeframe, and a description. There is no modal to open.
 */
export default function OngoingCard({ project }) {
  return (
    <article className="flex h-full flex-col rounded-sm border border-edge bg-panel p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-edge-strong">
      <div className="mb-4 aspect-[4/3] overflow-hidden rounded-sm border border-edge">
        {/* Scaled up so the blur's soft edges fall outside the frame. */}
        <ImageSlot
          src={project.image}
          className="h-full w-full"
          imgClassName="scale-110 object-cover blur-md"
        />
      </div>

      <div className="px-1 pb-1">
        <h3 className="font-display text-base leading-snug font-semibold text-ink">
          Ongoing project
        </h3>
        <p className="mt-1 font-mono text-[11px] text-faint">
          {[project.dateRange, project.institution].filter(Boolean).join(' · ')}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{project.blurb}</p>
      </div>
    </article>
  )
}
