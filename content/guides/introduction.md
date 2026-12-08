---
title: Introduction
description: What Izzy UI is, how it works, and what you get.
---

## Source-first component library

Izzy UI is a source-first component library for AdonisJS. Instead of pulling
templates from a locked `node_modules` package, you install production-ready
Edge components directly into your application with the CLI.

Every file lands in your codebase. You own the source, can inspect how it works,
and customize every line to match your application's needs.

## How it works

Izzy UI components are Edge templates with two layers:

**Edge components** (`<ui::*>`) are the tags you write in your templates. They
handle props, slots, variants, and class merging through the standard Edge
component system.

**Browser primitives** (`<ui-*>`) are custom elements registered by the runtime.
They handle complex interactive behavior — disclosures, dropdowns, modals,
toasts, and input affixes — without coupling your templates to implementation
details.

When you run `node ace ui:add button`, the CLI copies the component's Edge
template into your configured `componentsPath`. The provider mounts that
directory as the `ui` Edge disc, giving you the `<ui::button>` tag syntax.

## CLI-driven workflow

```bash
# Install a single component
node ace ui:add button --yes

# Install everything
node ace ui:add all --yes
```

Components are resolved from the Izzy UI registry, copied into your project,
and immediately available. There is no build step beyond what your AdonisJS
application already runs.

## Free and Pro catalog

Izzy UI ships with a free set of production-ready components. A Pro catalog
extends the registry with additional components for dashboards, settings pages,
data tables, and other application patterns.

## Built for adonisjs-livewire

Izzy UI is designed for applications using
[adonisjs-livewire](https://github.com/nicedoc/adonisjs-livewire). Edge
components and browser primitives integrate with Livewire's reactive model,
letting you wire interactive behavior through `wire:model`, `wire:click`, and
other Livewire directives.
