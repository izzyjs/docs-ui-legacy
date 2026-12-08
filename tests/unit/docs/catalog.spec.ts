import { test } from '@japa/runner'
import edge from 'edge.js'
import { docsContent, layoutsContent, proRoadmap } from '../../../resources/docs/catalog.js'
import { loadRegistryDocs } from '../../../resources/docs/registry_docs.js'

const everything = () => [...docsContent, ...layoutsContent]

test.group('Docs catalog', () => {
  test('covers exactly the documented partition', ({ assert }) => {
    assert.lengthOf(docsContent, 29)
    assert.deepEqual(layoutsContent.map((entry) => entry.name).sort(), ['header', 'sidebar'])
  })

  test('every name exists in the installed registry', async ({ assert }) => {
    const registry = await loadRegistryDocs()

    for (const entry of everything()) {
      assert.isTrue(registry.has(entry.name), `${entry.name} is missing from the registry`)
    }
  })

  test('every snippet compiles and resolves its components', async ({ assert }) => {
    const failures: string[] = []

    for (const entry of everything()) {
      for (const example of entry.examples) {
        try {
          const html = await edge.renderRaw(example.code)

          /**
           * Edge emits an unknown component tag verbatim rather than throwing,
           * so a surviving `<ui::` is a misspelled component or part name.
           */
          if (html.includes('<ui::')) {
            failures.push(`${entry.name} / ${example.title}: unresolved component tag`)
          }
        } catch (error) {
          failures.push(`${entry.name} / ${example.title}: ${(error as Error).message}`)
        }
      }
    }

    assert.deepEqual(failures, [])
  })

  test('no snippet uses a kebab-case component prop', ({ assert }) => {
    const offenders: string[] = []
    const kebab = /\s(?!aria-|data-)([a-z]+-[a-z-]+)=/g

    for (const entry of everything()) {
      for (const example of entry.examples) {
        for (const line of example.code.split('\n')) {
          if (!line.includes('<ui::')) continue
          for (const match of line.matchAll(kebab)) {
            offenders.push(`${entry.name} / ${example.title}: ${match[1]}`)
          }
        }
      }
    }

    assert.deepEqual(offenders, [])
  })

  test('every entry has at least one example', ({ assert }) => {
    const empty = everything()
      .filter((entry) => entry.examples.length === 0)
      .map((entry) => entry.name)

    assert.deepEqual(empty, [])
  })

  test('example titles are unique within an entry', ({ assert }) => {
    for (const entry of everything()) {
      const titles = entry.examples.map((example) => example.title)
      assert.equal(new Set(titles).size, titles.length, `${entry.name} repeats an example title`)
    }
  })

  test('authored prose is English', ({ assert }) => {
    const accented = /[áàâãéêíóôõúçÁÀÂÃÉÊÍÓÔÕÚÇ]/

    for (const entry of everything()) {
      assert.notMatch(entry.description, accented, `${entry.name} description is not English`)
      for (const example of entry.examples) {
        assert.notMatch(example.title, accented, `${entry.name} / ${example.title}`)
      }
    }
  })

  test('the Pro roadmap names nothing the package already ships', async ({ assert }) => {
    const registry = await loadRegistryDocs()
    const shipped = proRoadmap.filter((name) => registry.has(name.toLowerCase().replace(/ /g, '-')))

    assert.deepEqual(shipped, [], 'a roadmap entry now exists and should be documented instead')
  })
})
