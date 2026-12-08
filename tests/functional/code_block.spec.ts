import { test } from '@japa/runner'
import edge from 'edge.js'

test.group('site.code', () => {
  test('highlights the snippet with both themes', async ({ assert }) => {
    const html = await edge.render('components/site/code', {
      code: '<ui::button>Save</ui::button>',
      lang: 'edge',
    })

    assert.include(html, 'class="shiki')
    assert.include(html, '--shiki-light')
    assert.include(html, '--shiki-dark')
  })

  test('carries a copy control over the raw source', async ({ assert }) => {
    const html = await edge.render('components/site/code', {
      code: 'node ace ui:add button',
      lang: 'bash',
    })

    assert.include(html, 'data-ui-input-copyable')
    assert.include(html, '<textarea')
  })

  test('a filename bar is a header, so closest() still reaches the textarea', async ({
    assert,
  }) => {
    const html = await edge.render('components/site/code', {
      code: 'const a = 1',
      lang: 'typescript',
      title: 'app/example.ts',
    })

    assert.include(html, '<header')
    assert.include(html, 'app/example.ts')
  })
})
