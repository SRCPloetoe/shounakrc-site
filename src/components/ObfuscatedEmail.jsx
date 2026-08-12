/**
 * Renders an address as "user [at] domain [dot] tld" without the address ever
 * appearing in order in the DOM: the chunks are emitted reversed and flipped
 * back visually with row-reverse, and selection is disabled so it can't be
 * copied or regex-scraped out of the page source.
 */
export default function ObfuscatedEmail({ user, domain, tld, className = '' }) {
  const chunks = [user, ' [at] ', domain, ' [dot] ', tld]

  return (
    <span
      className={`inline-flex select-none flex-row-reverse whitespace-pre align-baseline font-mono ${className}`}
      aria-label="email address, written out to deter scrapers"
    >
      {chunks
        .map((chunk, index) => ({ chunk, key: index }))
        .reverse()
        .map(({ chunk, key }) => (
          <span key={key}>{chunk}</span>
        ))}
    </span>
  )
}
