import ConfettiSpot from './ConfettiSpot'
import { emailHint } from '../data/site'
import { popAts, popDots } from '../lib/confetti'

/**
 * Renders an address as "user [at] domain [dot] tld" without the address ever
 * appearing in order in the DOM: the chunks are emitted reversed and flipped
 * back visually with row-reverse, and selection is disabled so it can't be
 * copied or regex-scraped out of the page source. Clicking [at] or [dot] several
 * times in a row throws confetti.
 */
export default function ObfuscatedEmail({ user, domain, tld, className = '' }) {
  const chunks = [
    { text: user },
    { text: ' [at] ', pop: popAts },
    { text: domain },
    { text: ' [dot] ', pop: popDots },
    { text: tld },
  ]

  return (
    <span
      className={`inline-flex select-none flex-row-reverse whitespace-pre align-baseline font-mono ${className}`}
      aria-label="email address, written out to deter scrapers"
      aria-description={emailHint}
      data-hint={emailHint}
      data-hint-tap=""
    >
      {chunks
        .map((chunk, index) => ({ ...chunk, key: index }))
        .reverse()
        .map(({ text, pop, key }) =>
          pop ? (
            <ConfettiSpot key={key} pop={pop} className="-my-2 py-2">
              {text}
            </ConfettiSpot>
          ) : (
            <span key={key}>{text}</span>
          ),
        )}
    </span>
  )
}
