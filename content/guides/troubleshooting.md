---
title: Troubleshooting
description: Common issues and solutions when working with Izzy UI.
---

## Compound props are silently dropped

**Symptom:** An icon or nested prop does not render, and no error appears in the console.

**Cause:** Compound props must be camelCase. Kebab-case versions are silently dropped by the tag processor.

```edge
{{-- ✗ Icon never renders --}}
<ui::button icon-leading="ph:plus">New</ui::button>

{{-- ✓ Icon renders --}}
<ui::button iconLeading="ph:plus">New</ui::button>
```

The colon-separated form also works:

```edge
<ui::button icon:leading="ph:plus">New</ui::button>
```

This applies to all compound props: `iconLeading`, `iconTrailing`, `iconVariant`, and any nested prop prefixes.

## Sync overwrites local templates

**Symptom:** Custom modifications to component templates are gone after running a sync command.

**Cause:** `ui:sync` and `ui:add all` replace the files in your `componentsPath` with fresh copies from the installed package.

**Solution:** Always commit your working changes to Git before running sync:

```bash
git add -A && git commit -m "Save custom component changes"
pnpm ui:sync
```

You can then review the diff and reapply your modifications on top of the updated templates.

## Browser runtime not loaded

**Symptom:** Browser primitives like `<ui-modal>` or `<ui-dropdown>` render as unknown elements. Clicking triggers does nothing. No custom events fire.

**Cause:** The client entrypoint was not imported.

**Solution:** Add the import to your browser JavaScript entrypoint:

```ts title="resources/js/app.js"
import '@izzyjs/ui/client'
```

This registers all 21 custom elements and the optional Alpine bridge. Without it, the `<ui-*>` elements are inert HTML.

## Icon not rendering

**Symptom:** An icon prop is set but nothing appears, or the element renders an empty space.

**Cause:** Phosphor icons require the `ph:` namespace prefix. Bare names resolve to the same icon, but only if the icon provider is configured.

```edge
{{-- ✓ Both forms work --}}
<ui::button icon="ph:check">Save</ui::button>
<ui::button icon="check">Save</ui::button>
```

**Solution:** Verify that your `config/ui.ts` includes the icon provider:

```ts title="config/ui.ts"
{
  icon: () => import('@iconify-json/ph').then((module) => ({ icons: module.icons })),
}
```

If the icon still does not render, check that the icon name exists in the Phosphor set. Common mistakes include using `ph:phosphor-check` (redundant prefix) or `ph:checkmark` (correct name is `ph:check`).
