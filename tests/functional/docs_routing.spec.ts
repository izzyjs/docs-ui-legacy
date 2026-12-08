import { test } from '@japa/runner'
import { guideManifest } from '../../resources/docs/guides.js'

test.group('Docs routing', () => {
  test('a known component renders', async ({ client }) => {
    const response = await client.get('/docs/components/button')

    response.assertStatus(200)
    response.assertTextIncludes('node ace ui:add button')
  })

  test('a known layout renders', async ({ client }) => {
    const response = await client.get('/docs/layouts/sidebar')

    response.assertStatus(200)
  })

  test('an unknown section is a 404', async ({ client }) => {
    const response = await client.get('/docs/banana/button')

    response.assertStatus(404)
  })

  test('a component slug is not reachable through the layouts section', async ({ client }) => {
    const response = await client.get('/docs/layouts/button')

    response.assertStatus(404)
  })

  test('an unknown slug is a 404', async ({ client }) => {
    const response = await client.get('/docs/components/nonexistent')

    response.assertStatus(404)
  })

  test('examples are compiled, not printed as literal tags', async ({ assert, client }) => {
    const response = await client.get('/docs/components/button')
    const body = response.text()
    const previews = body.slice(0, body.indexOf('id="source"'))

    assert.notMatch(previews, /<ui::[a-z.]+/)
    assert.include(body, 'data-ui-component')
  })

  test('no dropped kebab prop leaks into the markup', async ({ assert, client }) => {
    const response = await client.get('/docs/components/button')

    assert.notInclude(response.text(), ' icon-leading=')
    assert.notInclude(response.text(), ' icon-trailing=')
  })

  test('the props table is derived, not the old hand-typed one', async ({ assert, client }) => {
    const response = await client.get('/docs/components/button')
    const body = response.text()

    assert.include(body, 'iconLeading')
    assert.include(body, `base&#x27; | &#x27;sm&#x27; | &#x27;xs`)
    assert.notInclude(body, 'solid')
  })

  test('a guide renders its markdown', async ({ assert, client }) => {
    const response = await client.get('/docs/guides/installation')

    response.assertStatus(200)
    assert.include(response.text(), 'pnpm add @izzyjs/ui')
    assert.include(response.text(), 'class="shiki')
    assert.notInclude(response.text(), '~Requirements')
    assert.notInclude(response.text(), '~Install the package')
    assert.notMatch(response.text(), /~ ~/)
  })

  test('code blocks keep every token of a code line on that line', async ({ assert, client }) => {
    const response = await client.get('/docs/guides/installation')
    const body = response.text()

    // Morph markers and synthetic newlines must not leak into highlighted
    // code: a Shiki "line" span holds one source line, so no newline may
    // appear between its token spans.
    const pre = body.slice(body.indexOf('<pre'), body.indexOf('</pre>'))
    const firstLine = pre.match(/<span class="line">([\s\S]*?)<\/span>/)?.[1] ?? ''
    assert.notInclude(firstLine, '\n')
    assert.notInclude(pre, '<!--[if ')
    assert.notInclude(body, '@markdownSlot()')
  })

  test('a guide fills the contents rail from its own headings', async ({ assert, client }) => {
    const response = await client.get('/docs/guides/patterns')
    const body = response.text()

    // The rail is built off the rendered headings, so an anchor is only
    // there when the heading it points at is.
    assert.include(body, 'On this page')
    assert.include(body, 'id="class-merging"')
    assert.include(body, 'href="#class-merging"')
    assert.include(body, 'data-toc-link')
  })

  test('every guide in the manifest renders', async ({ client }) => {
    for (const guide of guideManifest) {
      const response = await client.get(`/docs/guides/${guide.slug}`)
      response.assertStatus(200)
      response.assertTextIncludes(guide.title)
    }
  })

  test('a component slug is not reachable as a guide', async ({ client }) => {
    const response = await client.get('/docs/guides/button')

    response.assertStatus(404)
  })
})
