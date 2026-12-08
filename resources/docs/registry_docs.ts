/**
 * Derives the component reference from the installed @izzyjs/ui package.
 *
 * Nothing here is hand-maintained. The package already carries two
 * machine-readable sources of truth and this module reads both:
 *
 *   - `docs/components.md` — the canonical inventory. Section, prop names,
 *     field-decoration props, slots, parts, hooks, runtime elements and
 *     registry dependencies, for every component.
 *   - `registry/<name>.edge` — the implementation. Default values and the
 *     allowed values of each variant prop, which the inventory does not carry.
 *
 * The previous hand-typed catalog had already drifted: `button` was documented
 * with `size: 'md'` and `variant: 'solid'`, while the component reads
 * `'base' | 'sm' | 'xs'` and defaults to `outline`. Deriving makes that class
 * of error impossible — bump the package and the reference follows.
 *
 * Prose stays authored, in `catalog.ts`. This module never invents a
 * description.
 */

import { readFile, readdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export type PropGroup = 'main' | 'field'

export interface RegistryProp {
  name: string
  /** A TypeScript-ish type expression: a quoted union, `boolean`, or `string`. */
  type: string
  /** Literal default as written in the component, or null when there is none. */
  default: string | null
  /** Allowed values, when the component declares them as tailwind-variants keys. */
  values: string[]
  group: PropGroup
}

export interface RegistryComponent {
  name: string
  /** Section heading from components.md, e.g. `Actions and form controls`. */
  section: string
  props: RegistryProp[]
  /** Nested public components, in `ui::name.part` form. */
  parts: string[]
  /** Slot names, `default` included. */
  slots: string[]
  /** `data-ui-*` integration hooks. */
  hooks: string[]
  /** Custom elements and events, when the component has a runtime. */
  runtime: string[]
  /** Direct registry dependencies — not a transitive install list. */
  dependencies: string[]
}

/** Package root, resolved from a published entrypoint. */
function packageRoot(): string {
  const providerPath = fileURLToPath(import.meta.resolve('@izzyjs/ui/ui_provider'))
  return join(dirname(providerPath), '..', '..')
}

/**
 * ``a`, `b`, `c`.`` -> `['a', 'b', 'c']`; `none` and `default` pass through.
 *
 * Several metadata lines carry a trailing sentence after the list — input's
 * field props end with "These apply when `as` is not `button`." — so the value
 * is cut at the first sentence boundary before any backtick is read. Without
 * that cut, `as` and `button` join the prop table as phantom fields.
 */
function backtickList(value: string): string[] {
  const [head] = value.split(/\.\s+/, 1)
  const items = [...head.matchAll(/`([^`]+)`/g)].map((match) => match[1])
  if (items.length > 0) {
    return items
  }

  const plain = head.replace(/\.$/, '').trim()
  return plain === '' || plain === 'none' ? [] : plain.split(',').map((part) => part.trim())
}

/**
 * Walk a balanced brace pair starting at `open`, returning the index of its
 * closing brace. Quotes are not tracked: the registry never puts a brace
 * inside a class string, and a tolerant scan beats a real parser here.
 */
function matchBrace(source: string, open: number): number {
  let depth = 0
  for (let index = open; index < source.length; index++) {
    if (source[index] === '{') depth++
    else if (source[index] === '}') {
      depth--
      if (depth === 0) return index
    }
  }
  return source.length - 1
}

/**
 * Top-level keys of an object literal body, whatever the value shape is.
 *
 * The registry writes variants two ways — nested (`variant: { primary: { base:
 * '…' } }`) and flat (`size: { sm: 'text-xs' }`) — and an earlier brace-only
 * scan silently returned nothing for the flat form.
 */
function topLevelKeys(body: string): string[] {
  const keys: string[] = []
  let depth = 0
  let segmentStart = 0

  const push = (segment: string) => {
    const match = segment.match(/([A-Za-z0-9_]+|'[^']+')\s*:/)
    if (match) keys.push(match[1].replace(/'/g, ''))
  }

  for (let index = 0; index < body.length; index++) {
    const char = body[index]
    if (char === '{' || char === '[') {
      if (depth === 0) push(body.slice(segmentStart, index))
      depth++
    } else if (char === '}' || char === ']') {
      depth--
      if (depth === 0) segmentStart = index + 1
    } else if (char === ',' && depth === 0) {
      push(body.slice(segmentStart, index))
      segmentStart = index + 1
    }
  }
  push(body.slice(segmentStart))

  return [...new Set(keys)]
}

/** The body of the first `<key>: { … }` object at or after `from`. */
function objectBody(source: string, key: string, from = 0): string | null {
  const match = new RegExp(`\\b${key}\\s*:\\s*\\{`).exec(source.slice(from))
  if (!match) return null

  const open = source.indexOf('{', from + match.index)
  return source.slice(open + 1, matchBrace(source, open))
}

interface SourceFacts {
  defaults: Record<string, string | null>
  booleans: Set<string>
  values: Record<string, string[]>
}

/**
 * Read defaults and allowed values out of a component's Edge source.
 *
 * Defaults come from the `@let(x = $props.get('x') || 'y')` preamble every
 * registry component opens with; allowed values come from the `variants:`
 * block passed to `$ui.variants`.
 */
function readSourceFacts(source: string): SourceFacts {
  const defaults: Record<string, string | null> = {}
  const booleans = new Set<string>()
  const values: Record<string, string[]> = {}

  for (const match of source.matchAll(/@let\(\s*([A-Za-z0-9_]+)\s*=\s*([^\n]*)\)/g)) {
    const [, binding, expression] = match
    if (!expression.includes("$props.get('")) continue

    /**
     * `$ui.bool(...)` marks a boolean prop. The `=== undefined ? true : ...`
     * shape is the registry's way of writing a boolean that defaults to on.
     */
    if (expression.includes('$ui.bool(')) {
      booleans.add(binding)
      defaults[binding] = /===\s*undefined\s*\?\s*true/.test(expression) ? 'true' : 'false'
      continue
    }

    const literal = expression.match(/(?:\|\||\?\?)\s*'([^']*)'/)
    if (literal) {
      defaults[binding] = literal[1]
    } else if (/(?:\|\||\?\?)\s*(null|\[\])/.test(expression)) {
      defaults[binding] = null
    }
  }

  const variants = objectBody(source, 'variants')
  if (variants) {
    for (const key of topLevelKeys(variants)) {
      const body = objectBody(variants, key)
      if (!body) continue

      const keys = topLevelKeys(body)
      /** `{ true: …, false: … }` is a boolean, not a three-value union. */
      const isBooleanVariant = keys.every((value) => value === 'true' || value === 'false')
      if (isBooleanVariant) {
        booleans.add(key)
      } else if (keys.length > 0) {
        values[key] = keys
      }
    }
  }

  const defaultVariants = objectBody(source, 'defaultVariants')
  if (defaultVariants) {
    for (const match of defaultVariants.matchAll(/([A-Za-z0-9_]+)\s*:\s*'([^']*)'/g)) {
      defaults[match[1]] ??= match[2]
    }
  }

  return { defaults, booleans, values }
}

/** `['sm', 'base']` -> `'sm' | 'base'`; long palettes collapse to `string`. */
function typeExpression(prop: string, facts: SourceFacts): string {
  const values = facts.values[prop]
  if (values && values.length > 0 && values.length <= 8) {
    return values.map((value) => `'${value}'`).join(' | ')
  }
  if (values && values.length > 8) {
    return 'string'
  }
  if (facts.booleans.has(prop)) {
    return 'boolean'
  }
  return 'string'
}

/**
 * Parse `docs/components.md` into one record per component.
 *
 * Format, stable across the file: `## <Section>` opens a group,
 * ``### `ui::<name>` `` opens a component, and the metadata lines that follow
 * are `<Label>: <backticked list>`.
 */
function parseInventory(markdown: string): Map<string, Omit<RegistryComponent, 'props'> & {
  propNames: string[]
  fieldPropNames: string[]
}> {
  const components = new Map<
    string,
    Omit<RegistryComponent, 'props'> & { propNames: string[]; fieldPropNames: string[] }
  >()

  let section = ''
  let current: string | null = null

  for (const line of markdown.split('\n')) {
    const sectionMatch = line.match(/^##\s+(.+?)\s*$/)
    if (sectionMatch && !line.startsWith('###')) {
      section = sectionMatch[1]
      continue
    }

    const componentMatch = line.match(/^###\s+`ui::([a-z-]+)`\s*$/)
    if (componentMatch) {
      current = componentMatch[1]
      components.set(current, {
        name: current,
        section,
        propNames: [],
        fieldPropNames: [],
        parts: [],
        slots: [],
        hooks: [],
        runtime: [],
        dependencies: [],
      })
      continue
    }

    if (!current) continue
    const entry = components.get(current)!

    const fieldMatch = line.match(
      /^(Props|Field decoration props|Slots|Parts|Hooks|Runtime|Dependencies):\s*(.+)$/
    )
    if (!fieldMatch) continue

    const [, label, rest] = fieldMatch
    const list = backtickList(rest)

    if (label === 'Props') entry.propNames = list
    else if (label === 'Field decoration props') entry.fieldPropNames = list
    else if (label === 'Slots') {
      /**
       * The inventory writes the main slot as a bare word and the named ones
       * backticked — "Slots: `trigger`, default." — so it needs its own pass.
       */
      const head = rest.split(/\.\s+/, 1)[0]
      entry.slots = /(^|[\s,])default([\s,.]|$)/.test(head) ? [...list, 'default'] : list
    }
    else if (label === 'Parts') entry.parts = list
    else if (label === 'Hooks') entry.hooks = list
    else if (label === 'Runtime') entry.runtime = list
    else if (label === 'Dependencies') entry.dependencies = list
  }

  return components
}

let cache: Map<string, RegistryComponent> | null = null

/**
 * The full component reference, keyed by registry name.
 *
 * Read once per process — the package is immutable for the life of the
 * server, and parsing 58 Edge sources per request would be absurd.
 */
export async function loadRegistryDocs(): Promise<Map<string, RegistryComponent>> {
  if (cache) return cache

  const root = packageRoot()
  const inventory = parseInventory(await readFile(join(root, 'docs/components.md'), 'utf-8'))

  const registryDir = join(root, 'build/registry')
  const available = new Set(
    (await readdir(registryDir)).filter((file) => file.endsWith('.edge')).map((file) => file)
  )

  const resolved = new Map<string, RegistryComponent>()

  for (const [name, entry] of inventory) {
    const file = `${name}.edge`
    const facts: SourceFacts = available.has(file)
      ? readSourceFacts(await readFile(join(registryDir, file), 'utf-8'))
      : { defaults: {}, booleans: new Set(), values: {} }

    const toProp = (prop: string, group: PropGroup): RegistryProp => {
      const type = typeExpression(prop, facts)

      /**
       * A boolean declared only as a `{ true, false }` variant has no `@let`
       * default to read. Absent means off — `$ui.bool(undefined)` is false.
       */
      const fallback = type === 'boolean' ? 'false' : null

      return {
        name: prop,
        type,
        default: facts.defaults[prop] ?? fallback,
        values: facts.values[prop] ?? [],
        group,
      }
    }

    resolved.set(name, {
      name,
      section: entry.section,
      parts: entry.parts,
      slots: entry.slots,
      hooks: entry.hooks,
      runtime: entry.runtime,
      dependencies: entry.dependencies,
      props: [
        ...entry.propNames.map((prop) => toProp(prop, 'main')),
        ...entry.fieldPropNames.map((prop) => toProp(prop, 'field')),
      ],
    })
  }

  cache = resolved
  return resolved
}
