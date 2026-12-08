/**
 * Rail order for the Guides group.
 *
 * Alphabetical would be wrong here — Introduction has to come first — so the
 * order is explicit. A slug listed here must have a matching
 * `content/guides/<slug>.md`, and a content file with no entry here is
 * unreachable; `tests/unit/docs/guides.spec.ts` asserts both directions.
 */

export interface GuideEntry {
  slug: string
  title: string
}

export const guideManifest: GuideEntry[] = [
  { slug: 'introduction', title: 'Introduction' },
  { slug: 'installation', title: 'Installation' },
  { slug: 'configuration', title: 'Configuration' },
  { slug: 'first-component', title: 'Your first component' },
  { slug: 'source-components', title: 'Source components' },
  { slug: 'browser-primitives', title: 'Browser primitives' },
  { slug: 'component-anatomy', title: 'Component anatomy' },
  { slug: 'accessibility', title: 'Accessibility' },
  { slug: 'how-izzy-works', title: 'How Izzy works' },
  { slug: 'styling-components', title: 'Styling components' },
  { slug: 'variants', title: 'Variants' },
  { slug: 'theme', title: 'Theme' },
  { slug: 'dark-mode', title: 'Dark mode' },
  { slug: 'icons', title: 'Icons' },
  { slug: 'cli-add', title: 'ui:add' },
  { slug: 'cli-login', title: 'ui:login' },
  { slug: 'pro-components', title: 'Pro components' },
  { slug: 'creating-components', title: 'Creating components' },
  { slug: 'browser-api', title: 'Browser API' },
  { slug: 'troubleshooting', title: 'Troubleshooting' },
]
