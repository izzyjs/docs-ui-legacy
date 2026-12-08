---
title: Installation
description: Add Izzy UI to an AdonisJS application and install your first component.
---

## Requirements

Izzy UI targets AdonisJS 7 with
[adonisjs-livewire](https://github.com/nicedoc/adonisjs-livewire) and Tailwind
CSS 4. The registry components are Edge templates, so there is no build step
beyond the one your application already has.

## Install the package

```bash
pnpm add @izzyjs/ui
node ace configure @izzyjs/ui
```

The configure hook creates `config/ui.ts` and `resources/css/ui.css`, registers
`@izzyjs/ui/ui_provider` and `@izzyjs/ui/commands` in `adonisrc.ts`, and installs
the Tailwind, variant, merge and Iconify packages the registry uses.

## Import the tokens

Bring the generated token stub into your main stylesheet:

```css title="resources/css/app.css"
@import 'tailwindcss';
@import './ui.css';
```

## Register the browser runtime

The runtime registers the custom elements the interactive components rely on —
disclosures, dropdowns, modals, toasts, and the input affixes. Import it once:

```ts title="resources/js/app.js"
import '@izzyjs/ui/client'
```

## Install a component

```bash
node ace ui:add button --yes
```

`ui:add` writes into the `componentsPath` from `config/ui.ts`, and the provider
mounts that directory as the `ui` Edge disc. The component is now yours:

```edge
<ui::button variant="primary" iconLeading="ph:plus">New component</ui::button>
```

::callout{variant="warning" heading="Compound props are never kebab-case"}
The component tag processor camelCases colon-separated attribute keys, so
`iconLeading` and `icon:leading` both reach the component. `icon-leading` is
silently dropped and the icon never renders.
::

To install the whole registry at once:

```bash
node ace ui:add all --yes
```
