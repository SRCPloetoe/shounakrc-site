import { MDXProvider } from '@mdx-js/react'
import Container from '../components/Container'
import Icon from '../components/Icon'
import ImageSlot from '../components/ImageSlot'
import ObfuscatedEmail from '../components/ObfuscatedEmail'
import Reveal from '../components/Reveal'
import RotatingText from '../components/RotatingText'
import { ArticleLayout } from '../components/ArticleLayout'
import { asset } from '../lib/asset'
import { mdxComponents } from '../components/mdxComponents'
import AboutBody from '../content/about.mdx'
import { aboutSocials, emails, nameSpellings, site } from '../data/site'

export default function About() {
  return (
    <Container className="pt-8 pb-14 sm:pt-12 sm:pb-20">
      <header className="animate-fade-up flex flex-col-reverse gap-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            About
          </h1>
          <RotatingText
            prefix="I'm"
            terms={nameSpellings}
            randomize={false}
            className="mt-4"
          />
          <p className="mt-3 max-w-xl leading-relaxed text-muted">{site.tagline}</p>

          <a
            href={asset(site.cv)}
            target="_blank"
            rel="noreferrer"
            className="group mt-6 inline-flex items-center gap-2 text-sm text-accent underline-offset-4 hover:underline"
          >
            <Icon name="document" className="h-4 w-4" />
            My CV
            <Icon
              name="arrowRight"
              className="h-4 w-4 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
            />
          </a>
        </div>

        <ImageSlot
          src="/media/about/portrait.png"
          alt="Portrait of Shounak Ray Chaudhuri"
          className="aspect-square w-48 shrink-0 rounded-sm border border-edge sm:w-64"
        />
      </header>

      <MDXProvider components={mdxComponents}>
        <ArticleLayout className="mt-14">
          <AboutBody />
        </ArticleLayout>
      </MDXProvider>

      <Reveal as="section" className="mt-20 border-t border-edge pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">Elsewhere</h2>

        <ul className="mt-5 flex flex-wrap gap-5">
          {aboutSocials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-accent"
              >
                <Icon name={social.icon} className="h-[18px] w-[18px]" />
                {social.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold text-ink">Get in touch</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            Please use my school email for research or academic inquiries and my personal email for everything else, and include a concise subject line that tells me what your email is for.
          </p>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex flex-wrap items-baseline gap-2">
              <dt className="w-20 font-mono text-xs text-faint">School</dt>
              <dd>
                <ObfuscatedEmail {...emails.school} className="text-accent" />
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <dt className="w-20 font-mono text-xs text-faint">Personal</dt>
              <dd>
                <ObfuscatedEmail {...emails.personal} className="text-accent" />
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>
    </Container>
  )
}
