import ObfuscatedEmail from './ObfuscatedEmail'
import Reveal from './Reveal'
import { emails } from '../data/site'

/** Shared closing section on the Research and Projects pages. */
export default function Collaborate({ fields }) {
  return (
    <Reveal as="section" className="mt-20 border-t border-edge pt-10">
      <h2 className="font-display text-xl font-semibold text-ink">Collaborate with me</h2>

      <p className="mt-3 max-w-2xl leading-relaxed text-muted">
        I&apos;m always open to new work in {fields}. If you have a problem you think I&apos;d be
        useful on — or you just want to compare notes — reach out.
      </p>

      <p className="mt-4 text-sm text-muted">
        <ObfuscatedEmail {...emails.school} className="text-accent" />
      </p>
    </Reveal>
  )
}
