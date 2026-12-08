# docs-ui-legacy

Snapshot of the legacy Izzy UI documentation site (`apps/docs` from `izzyjs/ui`), published as a reference for how the docs were structured. It is an example to learn from, not a maintained app.

`package.json` still points at `@izzyjs/ui: workspace:*`, so it does not install standalone. Paid (Pro) component sources were removed.

## How the docs are built

| Piece | Where |
|-------|-------|
| Guide pages (Markdown + frontmatter `title`, `description`) | `content/guides/*.md` |
| Guide order in the sidebar rail | `resources/docs/guides.ts` (`guideManifest`) |
| Component catalog / registry docs | `resources/docs/catalog.ts`, `resources/docs/registry_docs.ts` |
| Routes (`/docs`, `/docs/:section/:slug`, old-URL redirects) | `start/routes.ts` |
| Page rendering | `app/controllers/docs_controller.ts` |
| Layouts and Markdown element overrides (h2, h3, pre, table, callout) | `resources/views/components/layouts/`, `resources/views/components/markdown/` |
| Site chrome (header, rail, footer, code blocks) | `resources/views/components/site/` |
| Search | `app/livewire/docs/search.ts` |
| Registry build (`node ace registry:build` -> `public/r/`) | `commands/registry_build.ts` |
| Tests that keep manifest and content in sync | `tests/unit/docs/` |

## Adding a guide

1. Create `content/guides/<slug>.md` with `title` and `description` frontmatter.
2. Add `{ slug, title }` to `guideManifest` in `resources/docs/guides.ts` at the position it should appear.
3. If the page replaces an old URL, add a redirect in `start/routes.ts`.
4. Run the tests: the guides spec fails if a slug has no file or a file has no slug.
