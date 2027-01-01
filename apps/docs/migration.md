---
title: Migrating to 1.0
description: Replace the APIs removed in 0.7.0, with migration notes for earlier versions.
---

# Migrating to 1.0

You can upgrade straight to the latest version. Read from the top down to the version you use now; each section lists only what you need to change.

## From 0.7.x to 1.0.0

There is nothing to change. The API is the same as in 0.7.0.

## From 0.6.x to 0.7.0

Five parts of the API that 0.6.2 marked as deprecated are gone. Everything else works as before, and requirements are unchanged.

| Removed                       | Use instead                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `returnPath`, `setReturnPath` | Your own state, as in the [routing guide](./guide/routing)                                       |
| `unregisterTarget(key)`       | The cleanup function that [`registerTarget`](./api#register-an-external-dom-destination) returns |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                   |
| `reset()`                     | `setSlotKey(null)`                                                                               |

TypeScript reports every remaining use. In plain JavaScript, `<Player.Host node={…} />` now shows nothing without an error, so search your code for `node=`.

## From 0.5.x to 0.6.0

**With `animate`, hiding now fades out.** `setSlotKey(null)` used to remove the content at once. The content now stays connected until the fade ends, for half the configured duration. `slotKey` still becomes `null` immediately. If your code or tests expect the element to leave the document right away, wait for the fade or leave `animate` off. Without `animate`, hiding is unchanged.

The focused element can receive another `focus` event in browsers without `moveBefore`.

## From 0.4.x to 0.5.0

**Removing overlapping slots changes behavior.** When several destinations share a key, the newest registration wins. Removing it first now restores the most recent remaining registration. To hide the content instead, explicitly call `setSlotKey(null)`.

## From 0.3.x to 0.4.0

- Keep Slots empty. Move `children` and HTML placeholders beside them; `children` and `dangerouslySetInnerHTML` now fail type checking and throw at runtime.
- Treat `targets` as `ReadonlyMap`; use registration actions instead of modifying snapshots.
- Keep destinations in Host's document and outside its own container. Cross-document and cyclic moves are rejected before mutation.

## From 0.2.x

- TypeScript projects need **TypeScript 5 or later**.
- If you used `reset()` to remove manual registrations, call the cleanup functions returned by `registerTarget()` instead.
- Host does not emit content during server rendering and mounts it after hydration. See the [SSR guide](./guide/ssr).

See the [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) for the full history.
