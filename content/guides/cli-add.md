---
title: ui:add
description: Install components into your application with the CLI.
---

# ui:add

The `ui:add` command copies component source files from the Izzy registry into your project.

## Usage

Install a single component:

```sh
node ace ui:add button
```

Install multiple components at once:

```sh
node ace ui:add button input dropdown
```

Install every available component:

```sh
node ace ui:add all --yes
```

When no arguments are passed, the command opens an interactive selector:

```sh
node ace ui:add
```

## Flags

| Flag | Alias | Description |
|------|-------|-------------|
| `--yes` | `-y` | Skip all confirmation prompts. |
| `--registry` | `-r` | Custom registry URL. Overrides `registryUrl` in `config/ui.ts`. |
| `--token` | `-t` | License or API token for authenticated registries. Overrides the saved token from `ui:login`. |

## Target directory

Files are written to the `componentsPath` defined in your `config/ui.ts` file. The default is:

```
resources/views/components
```

Each component is placed in its own subdirectory (e.g. `resources/views/components/button/`).

## Dependency resolution

Components can depend on other components. When you install a component whose dependencies are not yet present, the CLI prompts you to install them too.

For example, installing `dropdown` also installs `button` if it is not already in your project:

```sh
node ace ui:add dropdown
# "dropdown" depends on: button. Install them too? (Y/n)
```

With `--yes`, dependencies are installed automatically without prompting.

## Conflict behavior

If a component file already exists at the target path, the CLI logs a warning and skips that file. Existing files are never overwritten.

## Free vs Pro components

Free components are copied directly from the local registry bundled with `@izzyjs/ui`. No authentication is required.

Pro components require an active Izzy Pro subscription and an authenticated CLI. See [Pro components](/docs/pro-components) for details.

## Files created

Each installed component produces one or more Edge source files inside your `componentsPath`. These are standard Edge templates — you can read, edit, and version them like any other file in your project.

After installation, the CLI reports any npm dependencies you need to install manually:

```
Install dependencies: pnpm add @phosphor-icons/core (or npm i @phosphor-icons/core)
```
