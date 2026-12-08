---
title: Component anatomy
description: How Izzy UI components are structured — props, classes, variants, slots, and parts.
---

## Layer model

An Izzy UI component is an Edge template that renders HTML and styling. Some components also render a `<ui-*>` browser primitive for interactive behavior.

```
Edge component (<ui::dropdown>)
  → editable source file
    → HTML + Tailwind styling
    → optional <ui-dropdown> primitive
```

The Edge component is the surface you work with. The browser primitive is an implementation detail.

## Edge component vs browser primitive

`<ui::dropdown>` is an Edge component — it is a template you can edit. `<ui-dropdown>` is a browser primitive — a Custom Element that handles popover behavior. You write the Edge tag; it renders the primitive internally.

## Props and attributes

Two kinds of things go inside a `<ui::…>` tag, and they behave differently.

**Props** are the component's named API. They are listed on each component's page, and the component decides what to do with them — usually picking classes or rendering an extra element.

**Attributes** are everything else. `class` and the applicable native attributes are forwarded to the rendered element untouched.

```edge
<ui::button variant="primary" data-analytics="signup">Sign up</ui::button>
```

`variant` never reaches the DOM — it selects the primary styling. The `data-analytics` attribute is forwarded as written:

```html
<button type="button" class="bg-ui-primary …" data-analytics="signup">Sign up</button>
```

## Class merging

Components build their classes with Tailwind Variants, so a `class` you pass in is merged rather than appended. When your class collides with one the component already applies, yours wins and the component's is dropped:

```edge
<ui::button class="bg-red-500">Delete</ui::button>
```

The rendered button keeps `bg-red-500` and loses the `bg-ui-bg` it would normally carry. No `!` modifier needed.

This works for the registry's own scales too — `rounded-none` removes the component's `rounded-ui-*`, and `border-0` removes its `border`.

::callout{variant="warning" heading="Merging needs the variants helper"}
Only classes merged through `$ui.variants` participate. A component of your own that concatenates `{{ $props.get('class') }}` into a class string will emit both classes and let source order decide the winner.
::

## Split attribute forwarding

Some components render more than one element. `ui::input` renders a wrapping `<div>` around the `<input>`, which raises the question of where a forwarded attribute should go.

Styling attributes go to the wrapper, behavioral ones to the control:

```edge
<ui::input class="w-full" name="query" autofocus />
```

```html
<div class="w-full relative block group/input" data-ui-input>
  <input name="query" type="text" class="border block …" autofocus>
</div>
```

## Variant, color, and size

A component with more than one visual treatment exposes it as `variant`. A component that can be tinted exposes `color`. A component that comes in more than one scale exposes `size`.

```edge
<ui::button variant="primary" size="sm">Save</ui::button>
<ui::badge color="emerald" variant="solid">Active</ui::badge>
<ui::input variant="filled" size="sm" />
<ui::heading size="lg">Title</ui::heading>
```

## Icons

Icons are a prop, not a child. Pass a Phosphor name — `ph:check`, or the bare `check`, which resolves to the same icon.

```edge
<ui::button icon="ph:plus">New</ui::button>
```

When a component can place an icon on either side, the sided props are `iconLeading` and `iconTrailing`:

```edge
<ui::button iconLeading="ph:plus" iconTrailing="ph:caret-down">New</ui::button>
```

## Nested props

When a prop stands in for a whole component, the nested component's own props are reachable through a prefix. `iconVariant` configures the icon that `icon` rendered:

```edge
<ui::button icon="ph:bell" iconVariant="fill">Alerts</ui::button>
```

Colon-separated keys are camelCased by the tag processor, so the prefixed form is the same prop written differently — pick whichever reads better:

```edge
<ui::button icon="ph:bell" icon:variant="fill">Alerts</ui::button>
```

::callout{variant="warning" heading="Compound props are never kebab-case"}
`iconLeading` and `icon:leading` both arrive. `icon-leading` is silently dropped and the icon never renders.
::

## Keyboard hints

`kbd` renders a decorative shortcut hint. It is available on `ui::button`, `ui::input`, and `ui::tooltip`:

```edge
<ui::button kbd="⌘S">Save</ui::button>
<ui::input kbd="⌘K" placeholder="Search" />
```

## Field shorthands

A labelled control is a common enough arrangement to be worth a shorthand. The long form composes the parts:

```edge
<ui::field>
  <ui::label>Email</ui::label>
  <ui::input name="email" type="email" />
  <ui::error name="email" />
</ui::field>
```

Passing the field decoration props directly to the control expands to the same assembly:

```edge
<ui::input name="email" type="email" label="Email" description="Work address" />
```

Reach for the long form when you need to customize a part; the shorthand covers the rest.

## Component groups

A component that works on its own but can also be grouped gets a `.group` wrapper:

```edge
<ui::button.group>
  <ui::button>Copy</ui::button>
  <ui::button>Paste</ui::button>
</ui::button.group>
```

The same holds for `ui::avatar.group`, `ui::checkbox.group`, `ui::input.group`, `ui::menu.group`, `ui::navlist.group`, `ui::otp.group`, `ui::radio.group`, `ui::sidebar.group`, `ui::skeleton.group`, and `ui::toast.group`.

An input group composes a cohesive field around one or more controls, icons, and keyboard hints:

```edge
<ui::input.group label="Search">
  <ui::input.group.prefix>
    <ui::icon name="ph:magnifying-glass" />
  </ui::input.group.prefix>
  <ui::input name="query" placeholder="Search" />
  <ui::input.group.suffix>⌘K</ui::input.group.suffix>
</ui::input.group>
```

Where a child cannot stand alone, the wrapper takes the plain name and the children take `.item` — `ui::breadcrumbs`, `ui::menu`, `ui::navbar`, `ui::navlist`, `ui::navmenu`, `ui::pagination`, and `ui::sidebar`:

```edge
<ui::breadcrumbs>
  <ui::breadcrumbs.item href="/">Home</ui::breadcrumbs.item>
  <ui::breadcrumbs.item>Settings</ui::breadcrumbs.item>
</ui::breadcrumbs>
```

Items nest. A submenu is a menu part whose default slot is the nested panel:

```edge
<ui::menu>
  <ui::button>Actions</ui::button>

  <ui::menu.submenu heading="Move to" icon="ph:folder">
    <ui::menu.item href="/archive">Archive</ui::menu.item>
  </ui::menu.submenu>
</ui::menu>
```

A sidebar is the same pattern at layout scale — groups holding items, paired with `ui::sidebar.backdrop` for the mobile drawer:

```edge
<ui::sidebar collapsible>
  <ui::sidebar.header>
    <ui::sidebar.brand name="Acme" href="/" />
  </ui::sidebar.header>
  <ui::sidebar.nav>
    <ui::sidebar.group heading="Workspace">
      <ui::sidebar.item href="/projects" icon="ph:folders">Projects</ui::sidebar.item>
    </ui::sidebar.group>
    <ui::sidebar.spacer />
    <ui::sidebar.profile name="Ada Lovelace" initials="AL" />
  </ui::sidebar.nav>
</ui::sidebar>
<ui::sidebar.backdrop />
```

Table parts follow the structure of the markup they render, with `ui::table.sortable` as the control inside a column heading:

```edge
<ui::table>
  <ui::table.columns>
    <ui::table.column>
      <ui::table.sortable direction="asc" sorted wire:click="sortBy('name')">
        Name
      </ui::table.sortable>
    </ui::table.column>
  </ui::table.columns>
  <ui::table.rows>
    <ui::table.row><ui::table.cell>Ada</ui::table.cell></ui::table.row>
  </ui::table.rows>
</ui::table>
```

## Named parts

Parts usually sit inside their parent. When they cannot — a control that lives elsewhere on the page — they find each other by `name` instead of by nesting:

```edge
<ui::modal.trigger name="edit-profile">
  <ui::button>Edit profile</ui::button>
</ui::modal.trigger>

<ui::modal name="edit-profile">
  <p>Profile form</p>
  <ui::modal.close><ui::button variant="ghost">Cancel</ui::button></ui::modal.close>
</ui::modal>
```

## Slots

Composition is preferred over slots, but a slot is the right answer when a prop cannot carry markup. A `trigger` slot supplies the control that opens a panel:

```edge
<ui::dropdown>
  <x-slot:trigger>
    <ui::button iconTrailing="ph:caret-down">Options</ui::button>
  </x-slot:trigger>

  <ui::menu.item href="/settings">Settings</ui::menu.item>
</ui::dropdown>
```

Named slots appear where a region needs arbitrary content: `logo` on `ui::brand`, `icon`, `actions` and `controls` on `ui::callout`, `header` and `footer` on `ui::table`, `content` on `ui::tooltip`.

## Data binding

On form controls, `wire:model` is a forwarded native attribute — it reaches the underlying element and behaves exactly as it would there:

```edge
<ui::input wire:model="email" />
<ui::checkbox wire:model="terms" />
<ui::select wire:model="state" />
```

On components with no native element to bind — `ui::modal`, `ui::dropdown`, and `ui::tooltip` — `wire:model` is a documented prop that drives open state. `ui::modal` also takes `wire:close` and `wire:cancel`.

## Anomalies

Consistency loses to fit occasionally, and `inset` is the one to know about. It adds the negative margin needed to sit an element inline with surrounding text without stretching its container, and only `ui::badge` has it:

```edge
<ui::badge inset="top bottom">New</ui::badge>
```
