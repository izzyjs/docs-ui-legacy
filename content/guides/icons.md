---
title: Icons
description: Use Phosphor icons across Izzy UI components.
---

## Phosphor icon namespace

Izzy UI uses [Phosphor Icons](https://phosphoricons.com/) through [Iconify](https://iconify.dev/). Icon names use the `ph:` namespace prefix — for example `ph:check`, `ph:caret-down`, `ph:magnifying-glass`.

Bare names like `check` are automatically expanded to `ph:check` by the `$ui.iconName` helper.

## Icon component

The `<ui::icon>` Edge component renders a standalone icon:

```edge
<ui::icon name="ph:heart" />
<ui::icon name="ph:gear" class="size-5 text-ui-fg-muted" />
```

## Icon props on other components

Many components accept icon props to render icons alongside their content:

- **`icon`** — a single icon (leading position by default).
- **`iconLeading`** — explicitly places an icon before the content.
- **`iconTrailing`** — places an icon after the content.

```edge
<ui::button icon="ph:plus">New</ui::button>
<ui::button iconLeading="ph:plus" iconTrailing="ph:caret-down">New</ui::button>
<ui::input iconLeading="ph:magnifying-glass" placeholder="Search" />
<ui::menu.item icon="ph:pencil-simple">Edit</ui::menu.item>
```

### Nested icon props

Components that render an icon internally expose prefixed props to configure it. `iconVariant` sets the Phosphor style variant on the rendered icon:

```edge
<ui::button icon="ph:bell" iconVariant="fill">Alerts</ui::button>
```

Colon-separated keys are camelCased by the tag processor, so `icon:variant` is equivalent:

```edge
<ui::button icon="ph:bell" icon:variant="fill">Alerts</ui::button>
```

::callout{variant="warning" heading="Compound props are never kebab-case"}
`iconLeading` and `icon:leading` both arrive. `icon-leading` is silently dropped and the icon never renders.
::

## Icon configuration

The icon set is configured in `config/ui.ts` via the `icon` function. The default loads Phosphor:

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
