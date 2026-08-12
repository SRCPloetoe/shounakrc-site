import { Link } from 'react-router-dom'
import Container from '../components/Container'

export default function NotFound() {
  return (
    <Container className="py-28 text-center">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-ink">Page not found</h1>
      <p className="mt-4 text-muted">
        That page doesn&apos;t exist.{' '}
        <Link to="/" className="link">
          Head home
        </Link>
        .
      </p>
    </Container>
  )
}
