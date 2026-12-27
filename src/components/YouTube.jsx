import { useState } from 'react'
import Icon from './Icon'

/** The 11-character video id in any YouTube link. */
const videoId = (url) => url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1]

/** Seconds in a time written like "1:30", "1:02:03" or "90". */
const toSeconds = (time) =>
  String(time)
    .split(':')
    .reduce((total, part) => total * 60 + Number(part), 0)

/** Address of the player, which starts by itself. YouTube only takes whole seconds. */
function playerUrl(id, start, end) {
  const options = new URLSearchParams({ autoplay: 1 })
  if (start) options.set('start', Math.floor(toSeconds(start)))
  if (end) options.set('end', Math.ceil(toSeconds(end)))
  return `https://www.youtube-nocookie.com/embed/${id}?${options}`
}

/**
 * A YouTube video in a blog post, as wide as the text up to a limit that only
 * the wide view reaches, with an optional caption.
 * `start` and `end` are optional times in the video, like "1:30", to play between.
 * `title` names the video for screen readers. Until it's clicked it's only the
 * thumbnail, since each real player downloads over a megabyte.
 */
export default function YouTube({ url, title = 'YouTube video', caption, start, end }) {
  const id = videoId(url)
  const [playing, setPlaying] = useState(false)
  const [thumbnail, setThumbnail] = useState('hq720') // not every video has this size

  return (
    <figure className="mx-auto my-6 max-w-4xl first:mt-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-sm border border-edge bg-panel">
        {playing ? (
          <iframe
            src={playerUrl(id, start, end)}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${title}`}
            className="group absolute inset-0 h-full w-full"
          >
            <img
              src={`https://i.ytimg.com/vi/${id}/${thumbnail}.jpg`}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              onError={() => setThumbnail('hqdefault')}
              className="h-full w-full object-cover"
            />
            <span className="absolute top-1/2 left-1/2 flex h-12 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-sm border border-accent bg-cta text-cta-ink transition-colors duration-200 group-hover:bg-cta-hover">
              <Icon name="play" className="h-6 w-6" />
            </span>
          </button>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-2 text-sm leading-relaxed text-faint">{caption}</figcaption>
      ) : null}
    </figure>
  )
}
