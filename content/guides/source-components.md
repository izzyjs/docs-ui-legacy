---
title: Source components
description: The copy-in model — how Izzy UI components become yours.
---

Izzy UI uses a copy-in model. When you run `ui:add`, the component's Edge source is copied into your application — not installed as a dependency.

## Where files live

Components land in `resources/views/components/ui/` by default. The `componentsPath` config controls this destination:

```ts
// config/ui.ts
{
  componentsPath: 'resources/views/components/ui',
}
```

The provider mounts that directory as the `ui` Edge disc, so `<ui::button>` resolves to the file you own.

## What you can change

Every copied file is yours. You can modify:

- Markup and element structure
- Tailwind classes and styling
- Variant definitions and defaults
- Slot content and layout
- Composition and nesting

Installing a component is not importing a black-box visual component. It copies editable Edge source into your application.

## Upgrades

Because the files live in your codebase, upgrading `@izzyjs/ui` does not overwrite your changes. New versions may add components or update defaults, but your modified copies remain untouched.
