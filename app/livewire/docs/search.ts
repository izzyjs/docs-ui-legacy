import { Component } from 'adonisjs-livewire'
import { docsContent, layoutsContent } from '../../../resources/docs/catalog.js'

export interface SearchResult {
  slug: string
  title: string
  section: 'layouts' | 'components'
  href: string
}

const INDEX: SearchResult[] = [
  ...layoutsContent.map((entry) => ({
    slug: entry.name,
    title: entry.title,
    section: 'layouts' as const,
    href: `/docs/layouts/${entry.name}`,
  })),
  ...docsContent.map((entry) => ({
    slug: entry.name,
    title: entry.title,
    section: 'components' as const,
    href: `/docs/components/${entry.name}`,
  })),
]

/**
 * Rail filter over the documentation index. Filtering is in-memory: the index
 * is a versioned array, not a database table.
 */
export default class Search extends Component {
  constructor(params: any = {}) {
    super(params ?? {})
  }

  term: string = ''

  /**
   * Matching entries by slug or title, case-insensitive. Below two characters
   * the list stays empty so the rail does not flash the whole index on the
   * first keystroke.
   */
  get results(): SearchResult[] {
    const term = this.term.trim().toLowerCase()
    if (term.length < 2) {
      return []
    }

    return INDEX.filter(
      (entry) => entry.slug.toLowerCase().includes(term) || entry.title.toLowerCase().includes(term)
    )
  }

  async render() {
    return this.view.render('livewire/docs/search', { results: this.results })
  }
}
