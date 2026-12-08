---
title: Browser primitives
description: The <ui-*> elements that power interactive behavior.
---

Browser primitives are Custom Elements registered by the `@izzyjs/ui/client` module. They handle the client-side behavior that Edge components delegate to — focus management, keyboard interaction, popover state, dialog behavior, positioning, selection, and dismiss behavior.

Developers normally interact with Edge components (`<ui::*>`), not directly with browser primitives. The Edge layer renders the appropriate `<ui-*>` element and wires its attributes.

## Registered custom elements

| Element | Responsibility |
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

## Naming conventions

| Prefix | Usage | Example |
| --- | --- | --- |
| `ui-*` | Custom elements | `<ui-modal>`, `<ui-dropdown>` |
| `data-ui-*` | DOM hooks | `data-ui-component`, `data-ui-input` |
| `ui-*` | Custom events | `ui-modal-show`, `ui-toast-show` |
| `--ui-*` | CSS semantic tokens | `--ui-primary`, `--ui-radius` |
