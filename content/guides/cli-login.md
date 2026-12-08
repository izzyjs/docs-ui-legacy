---
title: ui:login
description: Authenticate with the Izzy Pro registry.
---

# ui:login

The `ui:login` command saves an authentication token for the Izzy Pro registry.

## Usage

Run the command and enter your token when prompted:

```sh
node ace ui:login
```

Or pass the token directly:

```sh
node ace ui:login --token <your-token>
```

## Token storage

The token is saved to `~/.izzy/config.json` under the `auth` key:

```json
{
  "auth": {
    "token": "your-license-key"
  }
}
```

Subsequent `ui:add` commands read this file automatically — you only need to log in once.

## When to use

You need to authenticate before installing [Pro components](/docs/pro-components). Free components do not require a token.
