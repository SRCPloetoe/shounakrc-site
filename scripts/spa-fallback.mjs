// GitHub Pages serves 404.html for any path it doesn't have a file for.
// Making it a copy of index.html lets the client router handle deep links
// like /blog/reading-a-point-cloud on a hard refresh.
import { copyFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
console.log('spa-fallback: dist/404.html written')
