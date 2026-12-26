import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'katex/dist/katex.min.css'
import './index.css'
import App from './App.jsx'
import { randomizeGradient } from './lib/gradient'

randomizeGradient()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* basename tracks Vite's base, so the same build works at the domain root
        and under a GitHub Pages project path like /shounakrc-site/. */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
