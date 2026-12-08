---
title: Your first component
description: Install and render your first Izzy UI component.
---

## Install the button

Run the CLI to add the button component to your project:

```bash
node ace ui:add button --yes
```

This creates the file at:

```
resources/views/components/ui/button/index.edge
```

The template is now yours — a standard Edge component you can open, read, and
edit like any other file in your application.

## Use it in a template

```edge
<ui::button variant="primary" iconLeading="ph:plus">
  Save changes
</ui::button>
```

The `<ui::button>` tag resolves through the `ui` Edge disc, which the provider
mounts from your configured `componentsPath`.

## The 5-step model

Every Izzy UI component follows the same lifecycle:

1. **CLI resolves** — `ui:add` locates the component in the Izzy UI registry.
2. **Copies** — The template files are written into your `componentsPath`.
3. **You own** — The files live in your codebase, tracked by your version control.
4. **Edit** — Open any component and change markup, styles, or defaults directly.
5. **Primitives handle behavior** — Browser primitives (`<ui-*>`) manage
   interactive state like disclosures, modals, and dropdowns without locking you
   into implementation details.

## Install more components

```bash
# A single component
node ace ui:add input --yes

# A group
node ace ui:add card badge avatar --yes

# Everything at once
node ace ui:add all --yes
```

Each component lands in the same directory structure under `componentsPath` and
is immediately available through the `<ui::*>` tag syntax.
