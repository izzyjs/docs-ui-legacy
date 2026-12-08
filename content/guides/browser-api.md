---
title: Browser API
description: Custom Elements, events, and programmatic control for browser primitives.
---

The client runtime registers custom elements that power interactivity. These browser primitives handle DOM behavior without requiring a framework.

## Client setup

Import the client entrypoint once from your browser JavaScript entrypoint to register the custom elements and optional Alpine bridge:

```ts title="resources/js/app.js"
import '@izzyjs/ui/client'
```

## Naming conventions

The client runtime uses explicit naming prefixes for stability and clarity:

- Browser primitives: `ui-*` (e.g. `<ui-modal>`, `<ui-dropdown>`)
- DOM hooks: `data-ui-*` (e.g. `data-ui-component`, `data-ui-input`)
- Custom events: `ui-*` (e.g. `ui-modal-show`, `ui-toast-show`)
- CSS semantic tokens: `--ui-*` (e.g. `--ui-primary`, `--ui-radius`)
- Icons: Phosphor `ph:*` namespace

## Registered custom elements

The `@izzyjs/ui/client` module registers 21 custom elements:

| Element | Runtime role |
| --- | --- |
| `ui-disclosure` | Expandable disclosure control. |
| `ui-disclosure-group` | Coordinates exclusive disclosures. |
| `ui-dropdown` | Popover-backed dropdown. |
| `ui-modal` | Dialog modal. |
| `ui-modal-trigger` | Dispatches a named modal-show event. |
| `ui-close` | Closes the nearest closeable runtime element. |
| `ui-listbox` | Listbox control. |
| `ui-option` | Listbox option. |
| `ui-menu` | Menu control. |
| `ui-submenu` | Nested menu control. |
| `ui-select` | Custom select control. |
| `ui-tooltip` | Tooltip control. |
| `ui-otp` | One-time-password input coordinator. |
| `ui-toast` | Toast dialog. |
| `ui-toast-group` | Collection container for notifications from descendant `ui-toast` elements. |
| `ui-toggle` | Toggle button. |
| `ui-input-clearable` | Clears its associated input. |
| `ui-input-copyable` | Copies its associated input value. |
| `ui-input-viewable` | Toggles an associated password input's visibility. |
| `ui-input-expandable` | Toggles an associated input's expanded state. |
| `ui-input-file` | Reflects a selected file name into its label. |

## Events

The runtime uses standard CustomEvent dispatches for component communication:

| Event | Source | Detail | Bubbles | Consumer action |
| --- | --- | --- | --- | --- |
| `ui-modal-show` | Consumer, `ui-modal-trigger`, or Alpine bridge | `{ name }` | No (on `document`) | A `ui-modal` opens when its configured `name` matches. |
| `ui-modal-close` | Consumer or Alpine bridge | `{ name? }` | No (on `document`) | Matching modal closes; omitting `name` closes all open modals. |
| `ui-disclosure-change` | `ui-disclosure` state change | `null` | Yes | Exclusive `ui-disclosure-group` closes other open disclosures. |
| `ui-toast-show` | Application code | `{ text?, heading?, variant?, duration? }` | No (on `document`) | Mounted `ui-toast` elements render the requested notification. |
| `input` | `ui-toggle`, `ui-input-clearable`, `ui-otp`, `ui-modal` | Native `Event` | Yes/No | Listen on control or form to react to new value. |
| `change` | `ui-toggle`, `ui-input-clearable`, `ui-modal` | Native `Event` | Yes/No | Listen on control or form to persist new state. |

## Programmatic control

To open a modal programmatically without Alpine, dispatch `ui-modal-show` on `document`:

```ts
document.dispatchEvent(new CustomEvent('ui-modal-show', { detail: { name: 'settings' } }))
```

To display a toast notification, dispatch `ui-toast-show` on `document`:

```ts
document.dispatchEvent(
  new CustomEvent('ui-toast-show', {
    detail: { heading: 'Saved', text: 'Your changes are live.', variant: 'success' },
  })
)
```

## Alpine bridge

When Alpine.js is present on the page when `@izzyjs/ui/client` loads, the runtime registers the `$ui` magic helper:

```js
$ui.modal('settings').show()
$ui.modal('settings').close()
```

These helper methods dispatch `ui-modal-show` and `ui-modal-close` on `document` with `{ name: 'settings' }` as the event detail.
