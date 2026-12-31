---
title: API reference
description: Types, defaults, and behavior for createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey, and dispose.
---

# API reference

Define a portal with the factory, render its content in Host, then select a Slot to move it. If you are new to the library, try the complete [quick-start example](./guide/quick-start) first. Use this page to look up exact types and behavior.

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| Option        | Type                       | Meaning                                                                                              |
| ------------- | -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `id`          | `string`                   | State-sharing key within one loaded library instance. Use a distinct ID for each independent portal. |
| `slots`       | `readonly string[]`        | Allowed slot keys. TypeScript 5+ automatically infers literals.                                      |
| `defaultSlot` | A declared slot key / none | Slot selected at the start. Without it, content starts hidden. From 0.6.0.                           |

Calling the factory during render creates new Host and Slot component types, causing remounts. Define it at module scope. The slot list provides type checking, not runtime validation. Validate values coming from untyped JavaScript yourself.

### Start in a slot {#default-slot}

From 0.6.0, `defaultSlot` shows the content without an Effect that calls `setSlotKey` after mounting.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

It sets the initial `slotKey` once, when the ID's state is first created. A `setSlotKey` call before mounting still wins, and remounting Host keeps the current selection. `reset()` hides the content; it does not return to `defaultSlot`. The server snapshot also starts with this key, so hydration matches. With `animate`, this first appearance does not fade in. If several factories share an ID, give them the same `defaultSlot`.

## `Host`

```tsx
<Player.Host><VideoPlayer /></Player.Host>
// The previous API remains supported:
<Player.Host node={<VideoPlayer />} />
```

| Prop        | Type / default                               | Meaning                                                                              |
| ----------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| `children`  | `ReactNode`                                  | Content to preserve. Supply either `children` or `node`.                             |
| `node`      | `ReactNode`                                  | Content prop retained for compatibility.                                             |
| `as`        | HTML tag / `'div'`                           | Container tag, chosen at creation. Keep it stable while mounted.                     |
| `className` | `string`                                     | Class of the container that wraps the content. From 0.6.0.                           |
| `style`     | `CSSProperties`                              | Inline style of that container. From 0.6.0.                                          |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Mount content immediately or wait for the first document connection.                 |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Animate from the old position to the new one on slot changes. See [below](#animate). |

With `mountWhen="connected"`, initial layout effects and `autoFocus` run after connection. Later moves or hiding do not remount content. Connection does not guarantee visibility or a nonzero size.

Host does not forward other HTML attributes or refs. Put events and ARIA attributes on your content or Slot. Host renders `null` on the server.

### Fill a slot {#fill-slot}

Host's container sits between the Slot and your content. Content with `height: 100%` needs that container to have a height too:

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` works as it does on a React element: numbers become pixels where a length is needed, and custom properties are supported. Updates keep the same container and do not remount the content. With `animate`, put your own `transform` or `opacity` on the content, because the animation sets both on the container. The same applies to `clip-path`.

### Move animation {#animate}

`animate` and the public `PortalAnimation` type are available from 0.5.0.

With `animate`, the Host animates its container from the old position to the new one when `setSlotKey` changes the slot. It works for any content and needs no extra library.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

It follows these rules to stay fast:

- **No layout while it plays.** The animation runs through the Web Animations API and changes only `transform`, `opacity` and, when the shape changes, `clip-path`.
- **Measure at move boundaries.** The on-screen box is recorded just before `setSlotKey`, and the new box is measured after the move, before the browser paints. No measurements run on every frame.
- **Interruptible.** Moving again mid-animation continues from where the content currently appears.
- **Free when off.** Without `animate`, nothing is measured.
- **Respects reduced motion.** With `prefers-reduced-motion: reduce`, nothing animates.

The default duration is 450 ms with a slight-overshoot `cubic-bezier(.2,.9,.3,1.08)` easing. Content that reappears after hiding (`null`) fades in over half the configured duration. From 0.6.0, hiding fades out over the same time: the content stays connected until the fade ends, ignores clicks, and continues from its current opacity if shown again. `slotKey` becomes `null` at once, so pausing media on `null` is not delayed. Without `animate`, or when the selected Slot itself unmounts, the content is removed immediately. Moves from a zero-size box (inside a hidden parent) are not animated. Between slots of different sizes, the content scales uniformly to match the width, so text and video are not distorted. If the content becomes taller for its width, the part that did not fit the old box is revealed as it moves (from 0.6.0). If it becomes shorter, its height changes at the start of the move.

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| Prop            | Type / default                | Meaning                                                     |
| --------------- | ----------------------------- | ----------------------------------------------------------- |
| `slotKey`       | A declared slot key           | Identifies this destination.                                |
| `as`            | HTML tag / `'div'`            | Destination tag. Use an element that can contain children.  |
| `ref`           | `Ref` for the tag             | Receives the destination element, e.g. for measurement.     |
| HTML attributes | Tag-specific `HTMLAttributes` | `className`, `id`, events, ARIA, data attributes, and more. |

Slots register on mount and unregister on unmount; hidden boundaries can also detach their refs. Host renders the content. `children` and `dangerouslySetInnerHTML` are rejected by types and at runtime. Render empty-state descriptions as siblings and never overwrite Slot content through external DOM code.

Slot's `ref` receives the destination element on both React 18 and 19. An inline ref function that changes every render does not re-register the destination. To use an element that React does not render, use [external DOM registration](#register-an-external-dom-destination) below.

If destinations with the same key overlap, **the last registration wins**. Cleaning up an older Slot does not unregister its replacement. If the latest destination is removed first, the content returns to the most recent destination that is still registered, so overlapping Slots during an exit animation do not drop the content.

Development builds warn once when more than one Host is mounted for a portal ID, when a slot key is not declared (`setSlotKey`, `Slot`, `registerTarget`), when one ID is created with different `slots`, and when a Host's `as` changes after mount. Production builds strip these checks.

## `usePortal()`

```tsx
const {
  slotKey,
  setSlotKey,
  returnPath,
  setReturnPath,
  targets,
  registerTarget,
  unregisterTarget,
  reset,
} = Player.usePortal()
```

| Member                         | Type                                | Behavior                                                                             |
| ------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------ |
| `slotKey`                      | Slot key or `null`                  | Current selection; initially `defaultSlot` or `null`.                                |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Select a destination, or hide with `null`.                                           |
| `returnPath`                   | `string \| null`                    | Optional router metadata; initially `null`.                                          |
| `setReturnPath(path)`          | `(string \| null) => void`          | Set metadata without changing the URL.                                               |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Snapshot of registered destinations. Do not mutate it.                               |
| `registerTarget(key, element)` | Returns `() => void`                | Register a manual destination and return an ownership-safe cleanup.                  |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | Remove every registration for a key.                                                 |
| `reset()`                      | `() => void`                        | Hide content and clear `returnPath`. Keep destinations and content's internal state. |

`slotKey` is a selection, not a connection or visibility signal: its target can be missing or hidden. `setSlotKey(null)` clears the selection; `reset()` also clears `returnPath`. Neither resets the content's React state.

Action references are stable per ID, and the returned object stays the same until the state changes, so the whole result is safe in effect dependencies. Changes to another ID do not notify this portal's subscribers. The hook subscribes to the entire snapshot for its chosen ID.

To know whether content is actually in a destination, use `slotKey !== null && targets.has(slotKey)`. It is `false` while hidden or while the selected Slot is not mounted yet, which is handy for pausing a hidden video.

### Register an external DOM destination

Use this when the destination is an existing DOM element. For normal React layouts, `Slot` handles registration and cleanup for you. The `Player` below is the factory defined above.

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

Every registration has a distinct identity, even when reusing the same element. The returned cleanup removes only its own registration, leaving other registrations intact. Prefer it over a manual `unregisterTarget` call to avoid removing a newer destination. Destinations must be in Host's document and cannot be its container or descendants. The library rejects cross-document adoption and cyclic moves before changing the DOM.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

From 0.6.0, use this hook when a component only needs to know which slot is selected. `usePortal()` subscribes to the whole state, so it also re-renders when any Slot registers or `returnPath` changes. That adds up in a list where each row mounts a Slot. `useSlotKey()` re-renders only when the selection changes. Combine it with [`setSlotKey`](#set-slot-key) when the component also moves the content.

## `setSlotKey(key)` {#set-slot-key}

From 0.6.0, the portal itself has the same action as the hook. Use it where hooks are not available, such as a router callback or a keyboard shortcut.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

Components that call `usePortal()` update as usual. A component that only moves the content can call this without subscribing to the portal's state. You can call it before Host or Slot mounts. Call it from events or Effects, never during render. Do not call it on the server, where module state is shared between requests.

Unlike an action kept from `usePortal()`, it keeps working after `dispose()` and applies to the new state.

## `dispose(): boolean`

Use this for an unused portal ID when a feature is permanently removed or a long-lived app creates and retires dynamic portals. Hiding, moving, and normal route changes do not require it. The following sequence assumes you own the React root and any manual target registrations.

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

Returns `false` while a Host, Slot, hook owner, subscriber or manual destination remains. Hidden committed owners also block disposal. Returns `true` after removing the ID's store or if no store exists. `reset()` only hides content; it does not dispose the store.

Call this after ownership ends, never during render or while mounting/transferring owners. Actions kept from `usePortal()` throw. Old registration cleanup is a safe no-op, and a later mount of the same factory uses a fresh store that starts at `defaultSlot`, or hidden without one.

## Public types

Import `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn`, and `TypedPortal` with `import type` from the package root. Internal store and component paths are not public API.
