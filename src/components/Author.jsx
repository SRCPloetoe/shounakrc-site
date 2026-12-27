import Icon from './Icon'
import ImageSlot from './ImageSlot'
import { authorPortraits } from '../data/authors'

/** A blog post author: small round portrait, or a generic face, and their name. */
export default function Author({ name }) {
  const portrait = authorPortraits[name]

  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-edge-strong bg-raised">
        {portrait ? (
          <ImageSlot src={portrait} className="h-full w-full" />
        ) : (
          <Icon name="user" className="h-4.5 w-4.5" />
        )}
      </span>
      {name}
    </span>
  )
}
