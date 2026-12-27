/**
 * Rehype plugin that groups an article into parts blog posts can fold:
 *
 *   ## Heading   starts a <section>, up to the next ## (ArticleSection.jsx)
 *   -# Label     starts a <details>, up to the next -# or ## (ArticleDetails.jsx)
 *   ### Heading  starts a <section> only if it ends in [-] or [+], up to the next
 *                ###, -# or ##
 *
 * Ending any of them in [-] or [+] sets whether it's closed or open when the page
 * loads, passed on as data-start. Everything else stays as it is. "-#" isn't
 * Markdown, so it arrives as ordinary paragraph text, and only counts at the start
 * of a line. This has to run before rehype-slug, or the marks end up in the ids.
 */
const MARKER = /^-#(?!#)[ \t]*/

const START_MARK = /\s*\[([+-])\]\s*$/

const element = (tagName, children, properties = {}) => ({
  type: 'element',
  tagName,
  properties,
  children,
})

/** Removes a [-] or [+] from the end of a heading, and returns it as properties. */
function takeStart(heading) {
  const last = heading.children.at(-1)
  const mark = last?.type === 'text' && last.value.match(START_MARK)
  if (!mark) return {}
  last.value = last.value.slice(0, mark.index)
  return { dataStart: mark[1] === '+' ? 'open' : 'closed' }
}

/** The paragraph's contents, as one list of nodes per line. */
function splitLines(paragraph) {
  const lines = [[]]
  for (const node of paragraph.children) {
    if (node.type !== 'text') {
      lines.at(-1).push(node)
      continue
    }
    node.value.split(/\r?\n/).forEach((value, index) => {
      if (index > 0) lines.push([])
      if (value) lines.at(-1).push({ type: 'text', value })
    })
  }
  return lines
}

/** Turns "-#" lines into <summary> elements, and leaves the rest as paragraphs. */
function pullOutMarkers(node) {
  if (node.type !== 'element' || node.tagName !== 'p') return [node]

  const lines = splitLines(node)
  const isMarker = ([first]) => first?.type === 'text' && MARKER.test(first.value)
  if (!lines.some(isMarker)) return [node]

  const result = []
  let paragraph = null
  for (const line of lines) {
    if (isMarker(line)) {
      const [first, ...rest] = line
      const label = [{ type: 'text', value: first.value.replace(MARKER, '') }, ...rest]
      result.push(element('summary', label))
      paragraph = null
    } else if (paragraph) {
      paragraph.children.push({ type: 'text', value: '\n' }, ...line)
    } else if (line.length) {
      paragraph = { ...node, children: line }
      result.push(paragraph)
    }
  }
  return result
}

export default function rehypeSections() {
  return (tree) => {
    const root = { children: [] }
    let section = null // each of these can hold the ones after it
    let details = null
    let subsection = null
    const add = (node) => (subsection ?? details ?? section ?? root).children.push(node)

    for (const node of tree.children.flatMap(pullOutMarkers)) {
      const tag = node.type === 'element' ? node.tagName : null

      if (node.type === 'mdxjsEsm') {
        root.children.push(node) // imports have to stay at the top level
      } else if (tag === 'h2') {
        section = details = subsection = null
        const started = element('section', [node], takeStart(node))
        add(started)
        section = started
      } else if (tag === 'summary') {
        details = subsection = null
        const started = element('details', [node], takeStart(node))
        add(started)
        details = started
      } else if (tag === 'h3') {
        subsection = null
        const start = takeStart(node)
        const started = start.dataStart ? element('section', [node], start) : null
        if (started) node.properties.dataFolds = 'true' // for ArticleHeading.jsx
        add(started ?? node)
        subsection = started
      } else {
        add(node)
      }
    }

    tree.children = root.children
  }
}
