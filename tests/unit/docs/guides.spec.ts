import { test } from '@japa/runner'
import { readdir, readFile } from 'node:fs/promises'
import edge from 'edge.js'
import app from '@adonisjs/core/services/app'
import { guideManifest } from '../../../resources/docs/guides.js'

const guidesDir = () => app.makePath('content/guides')

test.group('Guides', () => {
  test('every manifest slug has a content file', async ({ assert }) => {
    const files = new Set(await readdir(guidesDir()))

    for (const guide of guideManifest) {
      assert.isTrue(files.has(`${guide.slug}.md`), `content/guides/${guide.slug}.md is missing`)
    }
  })

  test('every content file appears in the manifest', async ({ assert }) => {
    const slugs = new Set(guideManifest.map((guide) => guide.slug))
    const dirEntries = await readdir(guidesDir())
    const files = dirEntries.filter((file) => file.endsWith('.md'))

    for (const file of files) {
      const slug = file.replace(/\.md$/, '')
      assert.isTrue(slugs.has(slug), `${file} is not in guideManifest, so it is unreachable`)
    }
  })

  test('every guide declares a title and a description', async ({ assert }) => {
    for (const guide of guideManifest) {
      const source = await readFile(`${guidesDir()}/${guide.slug}.md`, 'utf-8')

      assert.match(source, /^---\n/, `${guide.slug} has no frontmatter`)
      assert.include(source, 'title:', `${guide.slug} has no title`)
      assert.include(source, 'description:', `${guide.slug} has no description`)
    }
  })

  /**
   * Only the patterns guide: its snippets all stand alone, so a broken one is
   * a broken doc. Other guides show fragments meant to be pasted inside a
   * component, which cannot render on their own.
   */
  test('every patterns snippet compiles against the registry', async ({ assert }) => {
    const source = await readFile(`${guidesDir()}/patterns.md`, 'utf-8')
    const blocks = [...source.matchAll(/```edge[^\n]*\n([\s\S]*?)```/g)].map((match) => match[1])

    assert.isAbove(blocks.length, 0, 'patterns.md has no edge snippets')

    const failures: string[] = []

    for (const [index, code] of blocks.entries()) {
      try {
        await edge.renderRaw(code)
      } catch (error) {
        failures.push(`snippet #${index + 1}: ${(error as Error).message}`)
      }
    }

    assert.deepEqual(failures, [])
  })

  test('every fenced code block declares a language', async ({ assert }) => {
    for (const guide of guideManifest) {
      const source = await readFile(`${guidesDir()}/${guide.slug}.md`, 'utf-8')
      const fences = source.match(/^```(\w*)/gm) ?? []

      /** Opening fences are even-indexed; a closing fence carries no info string. */
      fences
        .filter((_, index) => index % 2 === 0)
        .forEach((fence) => {
          assert.notEqual(fence, '```', `${guide.slug} has a fence with no language`)
        })
    }
  })
})
