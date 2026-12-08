---
title: Configuration
description: Configure Izzy UI paths, icons, and behavior.
---

## Config file

Izzy UI configuration lives at `config/ui.ts`. The file is created by
`node ace configure @izzyjs/ui` and exports a partial `UiConfig` object.

```ts title="config/ui.ts"
import type { UiConfig } from '@izzyjs/ui/types'

const uiConfig: Partial<UiConfig> = {
  componentsPath: 'resources/views/components',
  icon: () => import('@iconify-json/ph').then((module) => ({ icons: module.icons })),
}

export default uiConfig
```

## componentsPath

The `componentsPath` setting controls where `node ace ui:add` places component
templates. Defaults to `resources/views/components`.

When a component is installed, its files are written to
`<componentsPath>/ui/<component-name>/`. The provider mounts this directory as
the `ui` Edge disc, enabling the `<ui::name>` tag syntax.

```ts title="config/ui.ts"
{
  // Place components in a dedicated directory
  componentsPath: 'resources/views/components',
}
```

## Icon configuration

Izzy UI uses [Iconify](https://iconify.dev/) for icon rendering. The `icon`
setting is an async function that returns an Iconify icon set.

The default configuration loads Phosphor icons:

```ts title="config/ui.ts"
{
  icon: () => import('@iconify-json/ph').then((module) => ({ icons: module.icons })),
}
```

To use a different icon collection, change the import:

```ts title="config/ui.ts"
{
  icon: () => import('@iconify-json/lucide').then((module) => ({ icons: module.icons })),
}
```

Icon names in components use the `ph:*` prefix by default (e.g. `ph:check`,
`ph:caret-down`). Bare names like `check` are automatically expanded to the
configured namespace.

## Edge disc mounting

The `ui_provider` automatically mounts the `componentsPath` directory as the
`ui` Edge disc. This is what enables the `<ui::button>` tag syntax instead of
referencing files with `@component()`.

You do not need to configure disc mounting manually — the provider handles it
during application boot.
