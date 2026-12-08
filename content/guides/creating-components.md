---
title: Creating components
description: Build custom Edge components that follow Izzy conventions.
---

You can create your own Edge components that follow the same conventions as the Izzy registry. This keeps your custom code consistent with the installed components and lets you use the same patterns across your entire application.

## The `ui` Edge disc

The provider mounts your `componentsPath` as the `ui` Edge disc. Any `.edge` file you place there becomes available as a `<ui::name>` tag:

```
resources/views/components/ui/
├── button/
│   └── index.edge        → <ui::button>
├── rating/
│   └── index.edge        → <ui::rating>
└── avatar/
    └── index.edge        → <ui::avatar>
```

A component that lives in a subfolder with an `index.edge` can also accept parts:

```
resources/views/components/ui/
└── rating/
    ├── index.edge        → <ui::rating>
    └── star.edge         → <ui::rating.star>
```

## Using Tailwind Variants

Registry components build their classes with Tailwind Variants so that a `class` you pass in is merged rather than appended. Your custom components should do the same:

```edge
@let(variants = $ui.variants({
  base: 'inline-flex items-center justify-center font-medium rounded-ui-md',
  variants: {
    variant: {
      primary: 'bg-ui-primary text-ui-primary-fg',
      ghost: 'bg-transparent text-ui-fg hover:bg-ui-bg-hover',
    },
    size: {
      sm: 'h-8 px-3 text-sm',
      md: 'h-10 px-4 text-sm',
      lg: 'h-12 px-6 text-base',
    },
  },
  defaultVariants: {
    variant: 'primary',
    size: 'md',
  },
}))

<button
  type="{{ type ?? 'button' }}"
  {{ $props.merge({ class: variants({ variant, size }) }).toAttrs() }}
>
  {{{ await $slots.main() }}}
</button>
```

The `$ui.variants` helper returns a function that resolves the active variant classes. `$props.merge()` combines those classes with anything the consumer passed, and `.toAttrs()` renders the remaining attributes.

## Props and attributes

Two kinds of things go inside a `<ui::…>` tag:

**Props** are the component's named API. Declare them with `@let` at the top of the template. The component decides what to do with them — usually selecting classes or rendering an extra element.

**Attributes** are everything else. `class` and native attributes are forwarded to the rendered element untouched.

```edge
@let(variant = $props.get('variant', 'primary'))
@let(disabled = $props.has('disabled'))

<button
  type="{{ type ?? 'button' }}"
  {{ disabled ? 'disabled' : '' }}
  {{ $props.merge({ class: variants({ variant }) }).toAttrs() }}
>
  {{{ await $slots.main() }}}
</button>
```

When the consumer writes:

```edge
<ui::button variant="ghost" data-analytics="save">Save</ui::button>
```

`variant` selects styling classes and never reaches the DOM. `data-analytics` is forwarded as written.

## Slot composition

Slots let consumers inject markup into named regions of your component. Use `{{{ await $slots.name() }}}` for unescaped HTML output:

```edge
<div class="flex flex-col gap-1.5">
  @if($slots.label || label)
    <label class="text-sm font-medium text-ui-fg">
      {{{ await $slots.label() }}}
      @if(label)
        {{ label }}
      @endif
    </label>
  @endif

  {{{ await $slots.main() }}}

  @if($slots.description || description)
    <p class="text-sm text-ui-fg-muted">
      {{{ await $slots.description() }}}
      @if(description)
        {{ description }}
      @endif
    </p>
  @endif
</div>
```

Consumers use named slots with the `x-slot` syntax:

```edge
<ui::field>
  <x-slot:label>Email address</x-slot:label>
  <ui::input name="email" type="email" />
  <x-slot:description>We'll never share your email.</x-slot:description>
</ui::field>
```

## Split attribute forwarding

When a component renders more than one element, styling attributes go to the wrapper and behavioral ones go to the control:

```edge
@let(wrapperClass = $ui.variants({ base: 'relative block' }))
@let(inputClass = $ui.variants({ base: 'block w-full border rounded-ui-md' }))

<div {{ $props.merge({ class: wrapperClass() }).toAttrs() }}>
  <input
    type="{{ type ?? 'text' }}"
    class="{{ inputClass() }}"
    {{ $props.only(['name', 'placeholder', 'required', 'autofocus', 'disabled', 'readonly', 'pattern', 'minlength', 'maxlength', 'min', 'max', 'step', 'wire:model']).toAttrs() }}
  />
</div>
```

This pattern keeps `class` on the outer wrapper while forwarding behavioral attributes like `name`, `placeholder`, and `wire:model` to the `<input>`.

## Following Izzy conventions

To keep your custom components consistent with the registry:

- Use `$ui.variants` for class merging — never concatenate `{{ $props.get('class') }}` into a string
- Name compound props in camelCase (`iconLeading`, not `icon-leading`)
- Use `variant`, `color`, and `size` for visual treatments
- Place icons as props, not children — accept Phosphor names like `ph:check`
- Use `.group` wrappers for components that can be grouped
- Use named parts (`.item`, `.trigger`, `.close`) for subcomponents
