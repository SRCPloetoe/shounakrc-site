import Icon from './Icon'

/** Trailing grid card signalling that more entries are on the way. */
export default function ComingSoonCard() {
  return (
    <article className="flex h-full flex-col items-center justify-center gap-3 rounded-sm border border-edge bg-panel p-3">
      <Icon name="filePlus" className="h-8 w-8 text-faint" />
      <p className="text-sm leading-relaxed text-faint">More projects coming soon.</p>
    </article>
  )
}
