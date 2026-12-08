---
title: Variants
description: How component variants work and how to customize them.
---

## How variants work

Izzy UI components use [Tailwind Variants](https://www.tailwind-variants.org/) to define their visual styles. Each component declares a set of variant keys that map to Tailwind class collections. The `$ui.variants` helper — exposed globally by the `ui_provider` — powers class resolution and merging.

## The variant, color, and size props

Most components expose one or more of these props:

- **`variant`** — selects the visual treatment (e.g. `primary`, `outline`, `ghost`, `soft`).
- **`color`** — tints the component (e.g. `red`, `emerald`, `blue`).
- **`size`** — controls the scale (e.g. `xs`, `sm`, `md`, `lg`).

```edge
<ui::button variant="primary" size="sm">Save</ui::button>
<ui::badge color="emerald" variant="solid">Active</ui::badge>
<ui::input variant="filled" size="sm" />
```

Not every component exposes all three. Check each component's API reference for the available props and their accepted values.

## Customizing variant defaults in the installed source

Because component templates are copied into your project, you can change the default variant values directly in the Edge file:

```edge title="resources/views/components/ui/button/index.edge"
@let(resolved = $ui.variants({
  base: 'inline-flex items-center justify-center font-medium',
  variants: {
    variant: {
      primary: 'bg-ui-primary text-ui-primary-fg hover:bg-ui-primary/90',
      outline: 'border border-ui-border bg-ui-bg hover:bg-ui-bg-muted',
      ghost: 'hover:bg-ui-bg-muted',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-9 px-4 text-sm',
      lg: 'h-10 px-5 text-base',
    },
  },
  defaultVariants: {
    variant: 'primary',  {{-- Change the default here --}}
    size: 'md',
  },
}))
```

Edit the class strings, add new variant keys, or remove ones you don't need. The changes apply everywhere the component is used.

## Class merging with Tailwind Variants

When you pass a `class` prop to a component, Tailwind Variants merges it with the resolved variant classes. If your class conflicts with one the component already applies, yours wins:

```edge
<ui::button class="bg-red-500">Delete</ui::button>
```

The rendered button keeps `bg-red-500` and drops the `bg-ui-primary` it would normally carry. No `!` modifier needed.

This also works with the registry's own token scales — `rounded-none` removes the component's `rounded-ui-*`, and `border-0` removes its `border`.

::callout{variant="warning" heading="Merging needs the variants helper"}
Only classes merged through `$ui.variants` participate in this behavior. A component that concatenates `{{ $props.get('class') }}` into a class string will emit both classes and let source order decide the winner.
::
