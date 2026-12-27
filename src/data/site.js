// Site-wide constants: identity, links, and the obfuscated email pieces.
// Emails are stored split so the full address never exists as one string.

export const site = {
  name: 'Shounak Ray Chaudhuri',
  domain: 'shounakrc.com',
  tagline: 'Engineering + Robotics @ Caltech',
  location: 'San Diego / Pasadena, CA',
  cv: '/cv.pdf',
}

/**
 * Rotated after the static "I'm" on the About page. Cycled in order, so this
 * array is the display order, not a set. Spanish shares the Latin spelling, so
 * it is covered by the first entry rather than repeated — RotatingText keys
 * terms by their text and cannot hold duplicates.
 */
export const nameSpellings = [
  'Shounak Ray Chaudhuri',
  'শৌনক রায় চৌধুরী',
  'शौनक राय चौधुरी',
]

/** Shown in the site-wide footer. */
export const footerSocials = [
  { icon: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/shounakrc/' },
  { icon: 'github', label: 'GitHub', href: 'https://github.com/SRCPloetoe' },
  { icon: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/@shounakrc' },
  {
    icon: 'scholar',
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?user=EWkrgi8AAAAJ',
  },
  { icon: 'orcid', label: 'ORCID', href: 'https://orcid.org/0009-0003-8084-7104' },
]

/** About page only — everything in the footer plus the personal accounts. */
export const aboutSocials = [
  ...footerSocials,
  { icon: 'discord', label: 'Discord', href: 'https://discord.gg/6yHhgpC' },
  {
    icon: 'spotify',
    label: 'Spotify',
    href: 'https://open.spotify.com/user/5cjyn9g3iyyzem5rl4b6s0e3l?si=de45e51bfca44414',
  },
  { icon: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/shounakrc/' },
]

// Address parts for <ObfuscatedEmail>. Never joined into a full string in JS.
export const emails = {
  school: { user: 'shounak', domain: 'caltech', tld: 'edu' },
  personal: { user: 'src ploetoe', domain: 'gmail', tld: 'com' },
}

/** Shown on every obfuscated address: beside the cursor, or on tap on a touchscreen. */
export const emailHint =
  'Email addresses are obfuscated like this to prevent AI scrapers from spamming my inbox. Just replace [at] with @ and [dot] with . when typing my email.'

export const navLinks = [
  { to: '/research', label: 'Research' },
  { to: '/projects', label: 'Projects' },
  { to: '/about', label: 'About' },
  { to: '/blog', label: 'Blog' },
]
