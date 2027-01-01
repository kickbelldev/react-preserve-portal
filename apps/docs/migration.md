---
title: Migrating to 0.7
description: Replace the APIs removed in 0.7.0, with migration notes for earlier versions.
---

# Migrating to 0.7

## From 0.6.x to 0.7.0

Five parts of the API that 0.6.2 marked as deprecated are gone. Everything else works as before, and requirements are unchanged.

| Removed                       | Use instead                                                                                      |
| ----------------------------- | ------------------------------------------------------------------------------------------------ |
| `returnPath`, `setReturnPath` | Your own state, as in the [routing guide](./guide/routing)                                       |
| `unregisterTarget(key)`       | The cleanup function that [`registerTarget`](./api#register-an-external-dom-destination) returns |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                   |
| `reset()`                     | `setSlotKey(null)`                                                                               |

TypeScript reports every remaining use. In plain JavaScript, `<Player.Host node={…} />` now shows nothing without an error, so search your code for `node=`.

The sections below describe each version at the time of its release. Where they mention these five, use the table above.

## From 0.6.1 to 0.6.2

No behavior changed. The five parts of the API that 0.7.0 removes were marked as deprecated, and editors show them struck through. [See what to use instead](#from-0-6-x-to-0-7-0).

## From 0.5.x to 0.6.0

Existing calls keep working, and requirements are unchanged. If you use `Host animate`, check the change to hiding below.

- [`defaultSlot`](./api#default-slot) replaces the Effect that calls `setSlotKey('main')` after mounting. Keep the Effect if the first slot depends on props or the URL.
- [`Host className` and `style`](./api#fill-slot) style the container around your content, for example to fill a Slot's height.
- [`Player.setSlotKey()`](./api#set-slot-key) moves content outside React components. [`Player.useSlotKey()`](./api#use-slot-key) reads the selection without re-rendering for other changes.
- Focus, scroll positions and editor selections are [restored after a move](./guide/preservation#without-movebefore) where the browser drops them. The focused element can receive another `focus` event in browsers without `moveBefore`.

**With `animate`, hiding now fades out.** `setSlotKey(null)` and `reset()` used to remove the content at once. The content now stays connected until the fade ends, for half the configured duration. `slotKey` still becomes `null` immediately. If your code or tests expect the element to leave the document right away, wait for the fade or leave `animate` off. Without `animate`, hiding is unchanged.

## From 0.4.x to 0.5.0

Existing factories, `Host node`, `mountWhen`, hook actions and `dispose()` remain supported. Requirements stay at React/React DOM 18 or later and TypeScript 5 or later.

- `Host animate` is optional move animation. It defaults to off; enable it with `true` or `{ duration, easing }`. It respects reduced motion.
- `Slot ref` exposes the destination DOM element. Use a ref type matching the `as` tag. Both React 18 and 19 are supported.
- The object returned by `usePortal()` now stays identical until the portal snapshot changes.

**Removing overlapping slots changes behavior.** When several destinations share a key, the newest registration wins. Removing it first now restores the most recent remaining registration. To hide the content instead, explicitly call `setSlotKey(null)` or `reset()`. `unregisterTarget(key)` still clears all registrations for the key.

If `moveBefore` fails during a connected move, the library falls back to `appendChild`. DOM nodes and React state remain, but focus, iframe and media state are not guaranteed. See the [API reference](./api) for the new options and defaults.

## From 0.3.x to 0.4.0

Existing factory calls, the `node` prop, and hook actions remain supported. This pre-1.0 minor release tightens several unsafe usage patterns:

- Keep Slots empty. Move `children` and HTML placeholders beside them; `children` and `dangerouslySetInnerHTML` now fail type checking and throw at runtime.
- Treat `targets` as `ReadonlyMap`; use registration actions instead of modifying snapshots.
- Keep destinations in Host's document and outside its own container. Cross-document and cyclic moves are rejected before mutation.

The default mount remains immediate. Choose `mountWhen="connected"` when initial measurements or autofocus require attachment. Host containers now survive outer Suspense/Activity hiding, including final cleanup on React 18. Explicit hide/reset and removed Slots still detach content.

`Player.dispose()` optionally releases an unused ID after all React owners and manual registrations are gone. It refuses while owners remain, including hidden ones. Retained actions throw after successful disposal; fresh mounts use a new store. See [the lifecycle guide](./guide/lifecycle-safety) and [API reference](./api).

## From 0.2.x

Existing factories, slot keys, `node`, and hook methods remain available. Review the following behavior and type requirements.

### JSX children

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

Do not supply both `node` and `children`. Slot-name literals infer without `as const`, and the published declarations require **TypeScript 5 or later**.

### `reset()` keeps destinations

Previously, `reset()` also cleared destination registrations. Version 0.3.0 **hides content and clears `returnPath`**, keeping mounted destinations registered. You can select a slot again immediately.

If you used `reset()` to remove manual registrations, call the cleanup functions returned by `registerTarget()` instead.

### Registration cleanup and SSR

`registerTarget()` now returns a cleanup function. Existing code can ignore the return value, but returning it from an Effect protects newer registrations from stale cleanup.

Host does not emit content during server rendering and mounts it after hydration. See the [SSR guide](./guide/ssr). React context and events still follow Host's React tree.

### Moves and subscriptions

Connected moves use `moveBefore` in supporting browsers, with `appendChild` as the fallback. Store subscriptions are isolated by portal ID, reducing notifications from unrelated portals.

See the [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) for the full history.
