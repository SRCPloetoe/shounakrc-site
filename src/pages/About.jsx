import { MDXProvider } from '@mdx-js/react'
import Container from '../components/Container'
import Icon from '../components/Icon'
import ImageSlot from '../components/ImageSlot'
import ObfuscatedEmail from '../components/ObfuscatedEmail'
import Reveal from '../components/Reveal'
import RotatingText from '../components/RotatingText'
import { ArticleLayout } from '../components/ArticleLayout'
import { brandColor } from '../components/iconPaths'
import { mdxComponents } from '../components/mdxComponents'
import AboutBody from '../content/about.mdx'
import { aboutSocials, emails, nameSpellings } from '../data/site'

export default function About() {
  return (
    <Container className="pt-8 pb-4 sm:pt-12 sm:pb-6">
      <MDXProvider components={mdxComponents}>
        <ArticleLayout
          lead={
            <header className="animate-fade-up mb-6">
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                About
              </h1>
              <RotatingText
                prefix="I'm"
                terms={nameSpellings}
                randomize={false}
                className="mt-4"
              />
            </header>
          }
          portrait={
            <ImageSlot
              src="/media/about/portrait.webp"
              alt="Portrait of Shounak Ray Chaudhuri"
              className="aspect-square w-36 shrink-0 rounded-sm border border-edge sm:w-44"
            />
          }
        >
          <AboutBody />
        </ArticleLayout>
      </MDXProvider>

      <Reveal as="section" className="mt-10 border-t border-edge pt-10">
        <h2 className="font-display text-xl font-semibold text-ink">Online presence</h2>

        <ul className="mt-5 flex flex-wrap gap-5">
          {aboutSocials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm text-muted transition-colors duration-200 hover:text-(--brand)"
                style={{ '--brand': brandColor(social.icon) }}
              >
                <Icon name={social.icon} className="h-[18px] w-[18px]" />
                {social.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <h2 className="font-display text-xl font-semibold text-ink">Contact me</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            Please use my school email for research or academic inquiries and my personal email for everything else, and include a concise subject line that tells me what your email is for.
          </p>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex flex-wrap items-baseline gap-2">
              <dt className="w-20 font-mono text-xs text-faint">School</dt>
              <dd>
                <ObfuscatedEmail {...emails.school} className="text-gradient-accent" />
              </dd>
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <dt className="w-20 font-mono text-xs text-faint">Personal</dt>
              <dd>
                <ObfuscatedEmail {...emails.personal} className="text-gradient-accent" />
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-faint">
          I made this website using Claude Code, with React, Vite, Tailwind CSS, and MDX, and the
          source code is{' '}
          <a
            href="https://github.com/SRCPloetoe/shounakrc-site"
            target="_blank"
            rel="noreferrer"
            className="link"
          >
            on GitHub
          </a>
          .
        </p>
      </Reveal>
    </Container>
  )
}
