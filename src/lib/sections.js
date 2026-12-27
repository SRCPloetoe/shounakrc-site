/** Event that unfolds every part of a blog post around the element it's sent from (useFold.js). */
export const OPEN_SECTION = 'open-section'

/** Unfolds whatever an element is folded into, right away. */
export const openSection = (element) =>
  element?.dispatchEvent(new CustomEvent(OPEN_SECTION, { bubbles: true }))
