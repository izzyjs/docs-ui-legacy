---
title: Dark mode
description: Configure dark mode support, prevent flash of unstyled theme, and toggle themes.
---

## Strategy

Izzy UI supports dark mode through the `.dark` class strategy configured in `resources/css/ui.css` using Tailwind CSS 4's custom variant:

```css title="resources/css/ui.css"
@custom-variant dark (&:where(.dark, .dark *));
```

When the `dark` class is present on `document.documentElement` (`<html>`), CSS tokens under the `.dark` selector override their light defaults.

## Pre-paint script

To prevent a flash of light theme during initial page load, place an inline script in your document `<head>` before stylesheets and module bundles:

```edge title="resources/views/components/site/head.edge"
<script>
  ;(function () {
    try {
      var saved = localStorage.getItem('theme')
      var dark = saved === 'dark' || (!saved && matchMedia('(prefers-color-scheme: dark)').matches)
      document.documentElement.classList.toggle('dark', dark)
    } catch (error) {}
  })()
</script>
```

This ensures the `dark` class is evaluated and applied synchronously before the browser paints the first frame.

## Toggling themes

Applications can wire a theme toggle button using an `onclick` handler:

```edge
<ui::button
  variant="ghost"
  size="sm"
  square
  aria-label="Toggle theme"
  onclick="toggleTheme()"
>
  @svg('ph:sun', { class: 'size-4 dark:hidden' })
  @svg('ph:moon', { class: 'hidden size-4 dark:block' })
</ui::button>
```

The toggle function checks the current theme state, toggles the `dark` class on `document.documentElement`, and saves the preference to `localStorage` under the `theme` key (`'dark'` or `'light'`).

## Dark mode design tokens

In `resources/css/ui.css`, dark mode tokens step up lightness rather than raw saturation on dark backgrounds to maintain visual balance and contrast:

```css title="resources/css/ui.css"
.dark {
  --ui-bg: #09090b;
  --ui-bg-muted: #18181b;
  --ui-bg-subtle: #131316;
  --ui-bg-elevated: #18181b;

  --ui-fg: #fafafa;
  --ui-fg-muted: #a1a1aa;
  --ui-fg-subtle: #71717a;

  --ui-border: #27272a;
  --ui-border-muted: #1f1f23;

  --ui-primary: #f97316;
  --ui-primary-fg: #1c0a00;

  --ui-ring: #f97316;
}
```
