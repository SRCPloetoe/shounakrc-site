import { ComingSoonIcon, ComingSoonText } from './ComingSoon'

/** Trailing grid card signalling that more entries are on the way. */
export default function ComingSoonCard() {
  return (
    <article className="flex h-full flex-col items-center justify-center gap-3 rounded-sm border border-edge bg-panel/50 p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-edge-strong">
      <ComingSoonIcon className="h-8 w-8 text-faint" />
      <p className="text-sm leading-relaxed text-faint">
        <ComingSoonText what="projects" />
      </p>
    </article>
  )
}
