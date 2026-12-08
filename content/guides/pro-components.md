---
title: Pro components
description: Install premium components with an active Izzy Pro subscription.
---

# Pro components

Izzy ships a growing set of free, open-source components. Pro components extend that set with premium, higher-complexity UI patterns.

## Free components

Free components install without authentication:

```sh
node ace ui:add button
```

No account or token is required.

## Pro components

Pro components require two things:

1. An active **Izzy Pro subscription**.
2. An **authenticated CLI**.

### Installation flow

First, authenticate with your license key:

```sh
node ace ui:login
```

Then install any Pro component by name:

```sh
node ace ui:add <pro-component>
```

The CLI reads your saved token from `~/.izzy/config.json` and fetches the component from the Pro registry.

## Pro roadmap

The following components are planned for the Pro tier. They are not yet available — there is no shipping code behind them yet.

| | | |
|---|---|---|
| Accordion | Autocomplete | Calendar |
| Carousel | Chart | Color picker |
| Command | Composer | Context |
| Date picker | Editor | File upload |
| Kanban | Pillbox | Popover |
| Slider | Tabs | Time picker |
| Timeline | | |
