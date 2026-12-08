---
title: How Izzy works
description: The design philosophy, public contract, and copy-in ownership model of Izzy UI.
---

## The copy-in model

Izzy UI is not a distributed dependency where templates are locked inside
`node_modules`. Components are copied directly into your application codebase
when installed.

You own the templates, can inspect how they work, adapt markup for your
application's specific accessibility or styling needs, and track every change in
your version control system.

## Public and internal surface

To balance ownership with upgradeability, `@izzyjs/ui` defines an explicit
compatibility contract:

The documented `<ui::…>` registry components, documented `data-ui-*` DOM hooks,
documented `ui-*` events, and documented `ui-*` custom elements are public.
Their names and documented behavior are stable within a major version.

Everything else is internal, including unlisted attributes, CSS selectors,
generated markup, module implementation details, and private JavaScript state.
Do not couple application code to internal details.

## Semantic tokens

Use `--ui-*` custom properties when theming UI components. These semantic
tokens are the supported CSS customization boundary. They do not make every
Tailwind class a public contract. Treat non-`--ui-*` variables and implementation
selectors as internal.

```css title="resources/css/ui.css"
:root {
  --ui-primary: #ea580c;
  --ui-primary-fg: #ffffff;
  --ui-radius: 0.5rem;
}
```

## DOM and runtime hooks

Only `data-ui-*` hooks documented with a component are supported for application
DOM queries and integration. Runtime integrations may use only documented
`ui-*` events and custom elements.

For example, modal integrations can listen for `ui-modal-show` and
`ui-modal-close`; disclosure changes dispatch `ui-disclosure-change`, and
applications show toasts by dispatching `ui-toast-show`.

## Icon conventions

Use Phosphor Iconify names with the `ph:*` prefix, such as `ph:check`.
`$ui.iconName()` preserves qualified names and expands a bare icon prop value to
the `ph:*` namespace. Other icon collections must be supplied as fully-qualified
Iconify names.

```edge
<ui::button icon="ph:caret-down">Open</ui::button>
<ui::button icon="caret-down">Open</ui::button>
```

::callout{variant="warning" heading="Compound props are never kebab-case"}
Write a compound name as `iconLeading` or as `icon:leading` — the tag processor
camelCases colon-separated keys, so both arrive as the same prop. Kebab-case
attributes never reach the component.
::

## Compatibility

Removing or renaming a public component, `data-ui-*` hook, `ui-*` event, custom
element, or `--ui-*` token requires a new major version. Additive changes and
bug fixes that preserve the documented contract may ship in minor or patch
releases.
