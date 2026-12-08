import { test } from '@japa/runner'
import { loadRegistryDocs } from '../../../resources/docs/registry_docs.js'

/**
 * The reference is read out of the installed package rather than typed by
 * hand. These assertions pin the values a hand-written table got wrong, so a
 * regression in the derivation is caught rather than silently shipped.
 */
test.group('Registry reference', () => {
  test('reads every component in the package inventory', async ({ assert }) => {
    const registry = await loadRegistryDocs()

    assert.equal(registry.size, 58)
  })

  test('button props are derived from the component source', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const button = registry.get('button')!
    const prop = (name: string) => button.props.find((candidate) => candidate.name === name)!

    assert.equal(prop('variant').default, 'outline')
    assert.equal(prop('size').default, 'base')
    assert.equal(prop('size').type, `'base' | 'sm' | 'xs'`)
    assert.equal(prop('align').default, 'center')
    assert.equal(prop('type').default, 'button')
    assert.equal(prop('loading').type, 'boolean')
    assert.equal(prop('square').default, 'false')
  })

  test('a long union collapses rather than filling the cell', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const color = registry.get('button')!.props.find((prop) => prop.name === 'color')!

    /** `color` carries the whole 26-value Tailwind palette. */
    assert.equal(color.type, 'string')
    assert.isAbove(color.values.length, 8)
  })

  test('a flat variant block still yields its allowed values', async ({ assert }) => {
    const registry = await loadRegistryDocs()

    /**
     * badge, text and heading write `size: { sm: 'text-xs' }` rather than
     * nesting an object per key. A brace-only scan returns nothing for that
     * shape, so key collection has to be value-shape agnostic.
     */
    const badge = registry.get('badge')!.props.find((prop) => prop.name === 'size')!
    const text = registry.get('text')!.props.find((prop) => prop.name === 'variant')!

    assert.equal(badge.type, `'lg' | 'md' | 'sm'`)
    assert.equal(text.type, `'default' | 'strong' | 'subtle'`)
  })

  test('a trailing sentence is not parsed as a prop', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const input = registry.get('input')!
    const fieldProps = input.props.filter((prop) => prop.group === 'field').map((p) => p.name)

    /** input's field-prop line ends with "…when `as` is not `button`." */
    assert.notInclude(fieldProps, 'button')
    assert.include(fieldProps, 'label')
  })

  test('the main slot is read even though it is not backticked', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const disclosure = registry.get('disclosure')!

    /** The inventory writes "Slots: `trigger`, default." */
    assert.includeMembers(disclosure.slots, ['trigger', 'default'])
  })

  test('parts and dependencies resolve', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const button = registry.get('button')!

    assert.deepEqual(button.parts, ['ui::button.group'])
    assert.deepEqual(button.dependencies, ['button-or-link'])
  })

  test('every component resolves at least one prop', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const empty = [...registry.values()].filter((c) => c.props.length === 0).map((c) => c.name)

    assert.deepEqual(empty, [])
  })
})
