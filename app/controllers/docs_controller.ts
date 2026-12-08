import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import logger from '@adonisjs/core/services/logger'
import {
  docsContent,
  layoutsContent,
  type ComponentCategory,
  type DocContent,
  type ExampleDoc,
} from '../../resources/docs/catalog.js'
import { guideManifest } from '../../resources/docs/guides.js'
import { loadRegistryDocs, type RegistryProp } from '../../resources/docs/registry_docs.js'

const SECTIONS = ['guides', 'layouts', 'components'] as const
type Section = (typeof SECTIONS)[number]

const SECTION_LABELS: Record<Section, string> = {
  guides: 'Guides',
  layouts: 'Layouts',
  components: 'Components',
}

const SIDEBAR_SECTIONS = [
  'getting-started',
  'concepts',
  'cli',
  'styling',
  'components',
  'advanced',
] as const
type SidebarSection = (typeof SIDEBAR_SECTIONS)[number]

const SIDEBAR_SECTION_LABELS: Record<SidebarSection, string> = {
  'getting-started': 'Getting Started',
  'concepts': 'Concepts',
  'cli': 'CLI',
  'styling': 'Styling',
  'components': 'Components',
  'advanced': 'Advanced',
}

export interface DocEntry {
  name: string
  title: string
  description: string
  section: Section
  examples: ExampleDoc[]
  props: RegistryProp[]
  fieldProps: RegistryProp[]
  parts: string[]
  slots: string[]
  dependencies: string[]
  runtime: string[]
}

export interface RailItem {
  slug: string
  title: string
  href: string
}

export interface RailGroup {
  key: string
  label: string
  items: RailItem[]
  groups?: { label: string; items: RailItem[] }[]
}

interface DocSource {
  path: string
  contents: string
}

interface RenderedExample {
  id: string
  title: string
  description: string | null
  /** Compiled Edge output — the live preview. */
  preview: string
  /** The same snippet as source, highlighted by the view. */
  code: string
}

/** `Color, circle and badge` -> `color-circle-and-badge`. */
function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function isSection(value: unknown): value is Section {
  return typeof value === 'string' && (SECTIONS as readonly string[]).includes(value)
}

export default class DocsController {
  /**
   * Authored prose joined to the derived reference, alphabetical by title.
   */
  private async entriesFor(section: 'layouts' | 'components'): Promise<DocEntry[]> {
    const registry = await loadRegistryDocs()
    const content: DocContent[] = section === 'layouts' ? layoutsContent : docsContent

    return content
      .map((entry): DocEntry => {
        const component = registry.get(entry.name)

        if (!component) {
          /**
           * `registry:build` already fails on an orphan name, so this is only
           * reachable if the package is swapped under a running process.
           */
          throw new Error(`Catalog entry "${entry.name}" is not in the installed registry`)
        }

        return {
          name: entry.name,
          title: entry.title,
          description: entry.description,
          section,
          examples: entry.examples,
          props: component.props.filter((prop) => prop.group === 'main'),
          fieldProps: component.props.filter((prop) => prop.group === 'field'),
          parts: component.parts,
          slots: component.slots,
          dependencies: component.dependencies,
          runtime: component.runtime,
        }
      })
      .sort((a, b) => a.title.localeCompare(b.title, 'en'))
  }

  /**
   * The six-group sidebar rail. Guides are split into logical sections;
   * components are grouped by category with subheadings.
   */
  private async rail(): Promise<RailGroup[]> {
    const guideItems = (slugs: string[]): RailItem[] =>
      slugs
        .map((slug) => guideManifest.find((g) => g.slug === slug))
        .filter((g): g is NonNullable<typeof g> => g !== undefined)
        .map((guide) => ({
          slug: guide.slug,
          title: guide.title,
          href: `/docs/guides/${guide.slug}`,
        }))

    const componentEntries = await this.entriesFor('components')

    const categoryOrder: ComponentCategory[] = [
      'Actions',
      'Forms',
      'Overlays',
      'Navigation',
      'Feedback',
      'Data display',
      'Layout',
    ]

    const componentGroups = categoryOrder
      .map((category) => ({
        label: category,
        items: componentEntries
          .filter((entry) => {
            const content = docsContent.find((c) => c.name === entry.name)
            return content?.category === category
          })
          .map((entry) => ({
            slug: entry.name,
            title: entry.title,
            href: `/docs/components/${entry.name}`,
          })),
      }))
      .filter((group) => group.items.length > 0)

    const groups: RailGroup[] = [
      {
        key: 'getting-started',
        label: SIDEBAR_SECTION_LABELS['getting-started'],
        items: guideItems(['introduction', 'installation', 'configuration', 'first-component']),
      },
      {
        key: 'concepts',
        label: SIDEBAR_SECTION_LABELS.concepts,
        items: guideItems([
          'source-components',
          'browser-primitives',
          'component-anatomy',
          'accessibility',
        ]),
      },
      {
        key: 'cli',
        label: SIDEBAR_SECTION_LABELS.cli,
        items: guideItems(['cli-add', 'cli-login', 'pro-components']),
      },
      {
        key: 'styling',
        label: SIDEBAR_SECTION_LABELS.styling,
        items: guideItems(['styling-components', 'variants', 'theme', 'dark-mode', 'icons']),
      },
      {
        key: 'components',
        label: SIDEBAR_SECTION_LABELS.components,
        items: [],
        groups: componentGroups,
      },
      {
        key: 'advanced',
        label: SIDEBAR_SECTION_LABELS.advanced,
        items: guideItems(['creating-components', 'browser-api', 'troubleshooting']),
      },
    ]

    return groups.filter(
      (group) => group.items.length > 0 || (group.groups && group.groups.length > 0)
    )
  }

  /**
   * Resolve the @izzyjs/ui package root from a published entrypoint — the
   * exports map does not publish the registry directory.
   */
  private packageRoot(): string {
    const providerPath = fileURLToPath(import.meta.resolve('@izzyjs/ui/ui_provider'))
    return join(dirname(providerPath), '..', '..')
  }

  private async sourcesFor(name: string): Promise<DocSource[]> {
    const packageRoot = this.packageRoot()
    const indexModule = await import(
      pathToFileURL(join(packageRoot, 'build/src/registry/index.js')).href
    )
    const item = (indexModule.ui as { name: string; files: { path: string }[] }[]).find(
      (candidate) => candidate.name === name
    )

    if (!item) {
      return []
    }

    return Promise.all(
      item.files.map(async (file) => ({
        path: file.path,
        contents: await readFile(join(packageRoot, 'build/registry', file.path), 'utf-8'),
      }))
    )
  }

  /**
   * Compile each example through Edge so the preview shows the real component
   * rather than the literal `<ui::…>` tag.
   *
   * A snippet that fails degrades to an inline notice: one bad catalog entry
   * must not take the page down, but it must be impossible to miss.
   */
  private async examplesFor(
    entry: DocEntry,
    view: HttpContext['view']
  ): Promise<RenderedExample[]> {
    return Promise.all(
      entry.examples.map(async (example) => {
        let preview: string

        try {
          preview = await view.renderRaw(example.code)
        } catch (error) {
          logger.error(
            { err: error, component: entry.name, example: example.title },
            'docs example failed to compile'
          )
          preview =
            '<p class="text-sm font-medium text-ui-destructive">' +
            'This example did not compile. Check the catalog.' +
            '</p>'
        }

        return {
          id: slugify(example.title),
          title: example.title,
          description: example.description,
          preview,
          code: example.code,
        }
      })
    )
  }

  async index({ view }: HttpContext) {
    return view.render('pages/docs/index', {
      rail: await this.rail(),
      layouts: await this.entriesFor('layouts'),
      components: await this.entriesFor('components'),
    })
  }

  async show({ params, view, response }: HttpContext) {
    const section = params.section

    /**
     * The section used to be ignored entirely, so /docs/banana/button
     * rendered the button page with a 200.
     */
    if (!isSection(section)) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }

    if (section === 'guides') {
      const position = guideManifest.findIndex((candidate) => candidate.slug === params.slug)

      if (position === -1) {
        response.status(404)
        return view.render('pages/errors/not_found')
      }

      const guide = guideManifest[position]

      return view.render('pages/docs/guide', {
        guide,
        guidePath: app.makePath('content/guides', `${guide.slug}.md`),
        rail: await this.rail(),
        previous: position > 0 ? guideManifest[position - 1] : null,
        next: position < guideManifest.length - 1 ? guideManifest[position + 1] : null,
      })
    }

    const entries = await this.entriesFor(section)
    const position = entries.findIndex((candidate) => candidate.name === params.slug)

    if (position === -1) {
      response.status(404)
      return view.render('pages/errors/not_found')
    }

    const entry = entries[position]

    return view.render('pages/docs/show', {
      entry,
      rail: await this.rail(),
      sectionLabel: SECTION_LABELS[section],
      examples: await this.examplesFor(entry, view),
      sources: await this.sourcesFor(entry.name),
      installCommand: `node ace ui:add ${entry.name}`,
      previous: position > 0 ? entries[position - 1] : null,
      next: position < entries.length - 1 ? entries[position + 1] : null,
    })
  }
}
