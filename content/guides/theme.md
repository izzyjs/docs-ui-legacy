---
title: Theme
description: Customize colors, typography, borders, shadows, and radii using CSS tokens.
---

## Semantic tokens

Izzy UI components are styled using semantic CSS custom properties defined in `resources/css/ui.css`. These `--ui-*` tokens represent the customization boundary of the registry.

Modifying token values in `:root` and `.dark` updates all installed components consistently across your entire application without editing individual Edge templates.

```css title="resources/css/ui.css"
:root {
  /* Primary brand color */
  --ui-primary: #ea580c;
  --ui-primary-fg: #ffffff;

  /* Focus ring */
  --ui-ring: #ea580c;

  /* Radii */
  --ui-radius: 0.5rem;
  --ui-radius-sm: calc(var(--ui-radius) - 0.125rem);
  --ui-radius-lg: var(--ui-radius);
  --ui-radius-full: calc(infinity * 1px);
}
```

## Token reference

The default `ui.css` defines token sets for light and dark themes:

### Backgrounds and surfaces

- `--ui-bg`: Base canvas background.
- `--ui-bg-muted`: Secondary background for panels and headers.
- `--ui-bg-subtle`: Subtle background distinction.
- `--ui-bg-elevated`: Background for elevated popovers and modals.

### Foregrounds

- `--ui-fg`: High-contrast body text.
- `--ui-fg-muted`: Muted secondary text and descriptions.
- `--ui-fg-subtle`: De-emphasized placeholder and hint text.

### States and actions

- `--ui-primary` and `--ui-primary-fg`: Primary brand actions and buttons.
- `--ui-destructive` and `--ui-destructive-fg`: Destructive actions and alerts.
- `--ui-accent` and `--ui-accent-fg`: Interactive accent backgrounds and badges.
- `--ui-ring`: Focus ring outline color.

### Borders and shadows

- `--ui-border`: Standard container and card borders.
- `--ui-border-muted`: Secondary divider borders.
- `--ui-shadow`, `--ui-shadow-md`, `--ui-shadow-lg`: Elevation shadow levels.

## Tailwind CSS 4 theme integration

The tokens map directly into Tailwind CSS 4 utilities using the `@theme` block:

```css title="resources/css/ui.css"
@theme {
  --color-ui-bg: var(--ui-bg);
  --color-ui-bg-muted: var(--ui-bg-muted);
  --color-ui-bg-subtle: var(--ui-bg-subtle);
  --color-ui-bg-elevated: var(--ui-bg-elevated);

  --color-ui-fg: var(--ui-fg);
  --color-ui-fg-muted: var(--ui-fg-muted);
  --color-ui-fg-subtle: var(--ui-fg-subtle);

  --color-ui-border: var(--ui-border);
  --color-ui-primary: var(--ui-primary);
  --color-ui-primary-fg: var(--ui-primary-fg);
  --color-ui-ring: var(--ui-ring);

  --radius-ui: var(--ui-radius);
  --radius-ui-sm: var(--ui-radius-sm);
  --radius-ui-lg: var(--ui-radius-lg);

  --shadow-ui: var(--ui-shadow);
  --shadow-ui-md: var(--ui-shadow-md);
  --shadow-ui-lg: var(--ui-shadow-lg);
}
```

This allows you to write utility classes such as `bg-ui-bg`, `text-ui-fg-muted`, `border-ui-border`, and `rounded-ui` anywhere in your application.
