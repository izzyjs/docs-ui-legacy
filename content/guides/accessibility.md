---
title: Accessibility
description: Keyboard, focus, and ARIA behavior across Izzy UI components.
---

Izzy UI browser primitives implement keyboard interaction, focus management, and ARIA semantics so that Edge components inherit accessible behavior without manual wiring.

## Keyboard behavior

| Component | Keys | Behavior |
| --- | --- | --- |
| `ui-dropdown` | Escape | Closes the dropdown and restores focus to the trigger. |
| `ui-dropdown` | Arrow Down / Arrow Up | Moves focus between menu items. |
| `ui-modal` | Escape | Closes the modal and restores focus to the trigger. |
| `ui-modal` | Tab / Shift+Tab | Cycles focus within the modal (focus trap). |
| `ui-select` | Arrow Down / Arrow Up | Navigates options. Enter or Space selects. |
| `ui-select` | Escape | Closes the listbox and restores focus. |
| `ui-disclosure` | Enter / Space | Toggles the disclosure panel. |
| `ui-disclosure-group` | Arrow Down / Arrow Up | Moves between disclosure triggers. |
| `ui-menu` | Arrow Down / Arrow Up | Moves between menu items. |
| `ui-submenu` | Arrow Right / Arrow Left | Opens or closes nested submenus. |
| `ui-listbox` | Arrow Down / Arrow Up | Moves between options. |
| `ui-tooltip` | Escape | Dismisses the tooltip. |
| `ui-toggle` | Enter / Space | Toggles the pressed state. |
| `ui-otp` | Arrow Left / Arrow Right | Moves between input fields. Backspace clears and moves back. |

## Focus management

**Modal focus trap.** When a `ui-modal` opens, focus moves into the dialog. Tab and Shift+Tab cycle through focusable elements inside the modal. Focus cannot leave until the modal closes.

**Dropdown focus restore.** When a `ui-dropdown` closes, focus returns to the element that opened it.

**Disclosure focus.** Activating a `ui-disclosure` moves focus into the expanded panel when it contains interactive content.

## ARIA semantics

Browser primitives apply appropriate ARIA roles and attributes:

| Primitive | ARIA role / attributes |
| --- | --- |
| `ui-modal` | `role="dialog"`, `aria-modal="true"` |
| `ui-dropdown` | `role="menu"` on the popover panel |
| `ui-menu` | `role="menu"`, items use `role="menuitem"` |
| `ui-listbox` | `role="listbox"`, options use `role="option"` |
| `ui-select` | `role="combobox"`, `aria-expanded`, `aria-haspopup` |
| `ui-disclosure` | `aria-expanded` on the trigger |
| `ui-tooltip` | `role="tooltip"` |
| `ui-toggle` | `aria-pressed` |
| `ui-toast` | `role="alert"` or `role="status"` depending on variant |

## Disabled behavior

Disabled controls (`disabled` attribute) are not focusable and do not respond to keyboard or pointer events. The browser primitive skips event handlers and applies `aria-disabled="true"` where appropriate.

## Dismiss behavior

**Escape key.** Closes the topmost dismissible layer — dropdown, modal, submenu, or tooltip.

**Click outside.** Dropdowns, selects, and tooltips close when focus moves outside their boundary. Modals close on backdrop click when configured to do so.

**Nested dismiss.** Closing a submenu does not close its parent menu. Closing a modal closes any open dropdowns or tooltips inside it.
