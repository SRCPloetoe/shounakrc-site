import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeSlug from 'rehype-slug'

// https://vite.dev/config/
export default defineConfig({
  // '/' for the custom domain (shounakrc.com). The github-pages workflow sets
  // VITE_BASE=/shounakrc-site/ so the same source builds for the project page
  // at SRCPloetoe.github.io/shounakrc-site/ without a code change.
  base: process.env.VITE_BASE || '/',
  plugins: [
    // MDX must run before the React plugin so it sees .mdx as JSX.
    {
      enforce: 'pre',
      ...mdx({
        providerImportSource: '@mdx-js/react',
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeSlug, rehypeKatex],
      }),
    },
    react({ include: /\.(jsx|js|mdx|md)$/ }),
    tailwindcss(),
  ],
})
