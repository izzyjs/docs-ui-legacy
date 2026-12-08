/*
|--------------------------------------------------------------------------
| View setup
|--------------------------------------------------------------------------
|
| Edge plugins and globals. `edge-markdown` gives us Shiki with the same
| dual-theme configuration used by the adonisjs-livewire docs, so a code
| block looks identical across the ecosystem and the theme swap stays a
| class toggle rather than a re-render.
|
*/

import edge from 'edge.js'
import { edgeMarkdown } from 'edge-markdown'

edge.use(edgeMarkdown, {
  prefix: 'markdown',
  highlight: {
    enabled: true,
    langs: ['edge', 'typescript', 'json', 'html', 'bash', 'dotenv', 'diff', 'css'],
    themes: {
      light: 'github-light',
      dark: 'github-dark',
    },
    defaultColor: false,
  },
  allowHTML: true,
  toc: {
    enabled: false,
  },
})

/**
 * Extract raw text from a HAST node tree.
 */
function hastToText(node: any): string {
  if (!node) return ''
  if (node.type === 'text') return node.value ?? ''
  if (Array.isArray(node.children)) {
    return node.children.map(hastToText).join('')
  }
  return ''
}

edge.global('nodeToText', hastToText)

/**
 * Fence an arbitrary snippet so `$markdown.render` highlights it.
 *
 * The catalog stores bare source, not markdown, and a code fence is the
 * only entry point edge-markdown exposes for highlighting a string. The
 * fence length adapts so a snippet containing backticks still closes
 * correctly.
 */
edge.global('codeFence', (code: string, lang: string = 'edge', title?: string) => {
  const longestRun = [...String(code).matchAll(/`+/g)].reduce(
    (longest, match) => Math.max(longest, match[0].length),
    0
  )
  const fence = '`'.repeat(Math.max(3, longestRun + 1))
  const meta = title ? `${lang} title="${title}"` : lang

  return `${fence}${meta}\n${code}\n${fence}`
})

/**
 * Build the "On this page" rail from rendered markdown.
 *
 * `edge-markdown` only hands back the table of contents as HTML, and the docs
 * layout wants the same `{ id, title }` shape the component pages already
 * pass, so the section headings are read back off the rendered output.
 */
edge.global('markdownToc', (html: string) => {
  return [...String(html).matchAll(/<h2\b[^>]*\sid="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/g)].map(
    (match) => ({
      id: match[1],
      /** The anchor link is chrome, not part of the section's name. */
      title: match[2]
        .replace(/<a[^>]*class="anchor-link"[^>]*>[\s\S]*?<\/a>/g, '')
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim(),
    })
  )
})
