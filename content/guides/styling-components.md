---
title: Styling components
description: Modify installed component templates, configure paths, and sync updates.
---

## The copy-in architecture

Because Izzy UI copies component files directly into your application, you have full ownership over the Edge templates. There are no black-box packages or hidden markup constraints.

When you install a component with `node ace ui:add`, its template is written into the directory configured by your application.

## Modifying templates directly

You can open any file under `resources/views/components/ui/` and edit its markup, Tailwind classes, or variant defaults directly:

```edge title="resources/views/components/ui/button/index.edge"
{{-- Customize default styles, element markup, or accessible attributes directly --}}
<button
  type="{{ type ?? 'button' }}"
  {{ $props.merge({ class: ['inline-flex items-center justify-center font-medium'] }).toAttrs() }}
>
  {{{ await $slots.main() }}}
</button>
```

Because the files live in your project, changes take effect immediately — no rebuild or plugin step required.

## Configuration

Your Izzy UI configuration file lives at `config/ui.ts`:

```ts title="config/ui.ts"
import type { UiConfig } from '@izzyjs/ui/types'

const uiConfig: Partial<UiConfig> = {
  componentsPath: 'resources/views/components',
  icon: () => import('@iconify-json/ph').then((module) => ({ icons: module.icons })),
}

export default uiConfig
```

The `componentsPath` setting controls where `ui:add` places newly installed templates. The `ui_provider` mounts this folder as the `ui` Edge disc, enabling the `<ui::*>` tag syntax.

## Syncing with upstream

To update or regenerate all registry components from the latest installed `@izzyjs/ui` package version:

```bash
pnpm ui:sync
```

or using Ace directly:

```bash
node ace ui:add all --yes
```

::callout{variant="warning" heading="Sync overwrites local templates"}
Running `ui:sync` or `ui:add all` replaces the files in your `componentsPath`. Always commit your working changes to Git before running sync so you can review diffs and preserve your custom modifications.
::
