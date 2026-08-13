/**
 * Resolves a root-relative asset path (`/media/...`, `/cv.pdf`) against the
 * deploy base.
 *
 * Files in public/ are referenced as plain strings, so Vite never sees them and
 * never rewrites them for `base`. On the custom domain the base is `/` and this
 * is a no-op; on a project page like SRCPloetoe.github.io/shounakrc-site/ it is
 * what keeps images and the CV from 404ing.
 *
 * Absolute URLs and data URIs pass through untouched.
 */
export function asset(path) {
  if (!path) return path
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(path)) return path

  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  return path.startsWith('/') ? `${base}${path}` : `${base}/${path}`
}
