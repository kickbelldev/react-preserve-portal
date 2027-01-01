---
title: API reference
description: Types, defaults, and behavior for createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey, and dispose.
---

# API reference

This page lists every option and what it does. If you are new here, start with the [quick start](./guide/quick-start).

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

Call it once, outside components. Calling it while rendering creates new component types and remounts the content. TypeScript checks the slot names; plain JavaScript values are not checked.

### Start in a slot {#default-slot}

Show the content from the start, without calling `setSlotKey`. From 0.6.0.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- It applies once, when the portal's state is first created. Mounting Host again keeps the current slot.
- If you call `setSlotKey` before mounting, that slot is used instead.
- The server starts with the same slot, so hydration matches.
- With `animate`, this first appearance does not fade in.
- If several `createPortal` calls share an ID, give them the same `defaultSlot`.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | Type / default                               | Meaning                                                                                                          |
| ----------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | Content to preserve. Supply either `children` or `node`.                                                         |
| `node`      | `ReactNode`                                  | Content prop retained for compatibility. Deprecated; see [what to use instead](./migration#from-0-6-1-to-0-6-2). |
| `as`        | HTML tag / `'div'`                           | Container tag, chosen at creation. Keep it stable while mounted.                                                 |
| `className` | `string`                                     | Class of the container that wraps the content. From 0.6.0.                                                       |
| `style`     | `CSSProperties`                              | Inline style of that container. From 0.6.0.                                                                      |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Mount content immediately or wait for the first document connection.                                             |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Animate from the old position to the new one on slot changes. See [below](#animate).                             |

`mountWhen="connected"` helps when the content measures itself or uses `autoFocus` on its first render. [Details](./guide/lifecycle-safety#mount-after-connecting).

Host does not accept other HTML attributes or a ref. Put events and ARIA attributes on your content or on the Slot. On the server, Host renders nothing.

### Fill a slot {#fill-slot}

Host's container sits between the Slot and your content. Content with `height: 100%` needs that container to have a height too:

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` works as on any React element. Changing it does not remount the content.

With `animate`, do not set `transform`, `opacity` or `clip-path` here, because the animation uses them. Set them on your content instead.

### Move animation {#animate}

Host slides and scales the content from the old Slot to the new one. It works with any content and needs no other library. From 0.5.0.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| Situation                       | What you see                                                            |
| ------------------------------- | ----------------------------------------------------------------------- |
| Moving to another Slot          | Moves for 450 ms with a slight overshoot, `cubic-bezier(.2,.9,.3,1.08)` |
| Hiding, or showing again        | Fades for half the duration. Hiding fades from 0.6.0.                   |
| Moving again before it ends     | Continues from where the content is now                                 |
| Slots of different sizes        | Scales evenly to match the width, so text and video are not distorted   |
| The user prefers reduced motion | No animation                                                            |
| Moving out of a hidden parent   | No animation                                                            |

**While fading out**, the content stays on the page but ignores clicks and the keyboard, and loses focus if it had it. `slotKey` becomes `null` right away, so code that pauses a video on `null` is not delayed. If the selected Slot itself unmounts, the content is removed at once.

**If the content's height changes with its width**, extra height is revealed during the move (from 0.6.0). Lost height disappears at the start of the move.

**The content is painted over the page while it moves**, so elements later in the document do not cover it on the way. To choose the level yourself, set `zIndex` in the `style` of Host. If the new Slot is inside an element with `overflow: hidden` or its own stacking context (such as `position: fixed`, or a `z-index`), the content stays within that element. Use a [View Transition](./guide/web-platform) if it must cross such a boundary.

**Performance.** The library measures once before and once after a move, not on every frame. The animation changes only `transform`, `opacity` and `clip-path`, so it causes no layout while it plays. Without `animate`, nothing is measured.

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

A Slot must stay empty. `children` and `dangerouslySetInnerHTML` are type errors and throw at runtime. Put placeholders next to it.

To use an element that React does not render, [register it yourself](#register-an-external-dom-destination).

**When two Slots share a key**, the last one registered wins. When it unmounts, the content returns to the previous one, so overlapping Slots during an exit animation do not drop the content.

**Development warnings.** Development builds warn once about:

- more than one Host for an ID
- a slot key that was not declared
- one ID created with different `slots`
- a Host whose `as` changes after mounting

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| Member                         | Type                                | Behavior                                                                                                                                                     |
| ------------------------------ | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `slotKey`                      | Slot key or `null`                  | Current selection; initially `defaultSlot` or `null`.                                                                                                        |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Select a destination, or hide with `null`.                                                                                                                   |
| `returnPath`                   | `string \| null`                    | Optional router metadata; initially `null`. Deprecated; see [what to use instead](./migration#from-0-6-1-to-0-6-2).                                          |
| `setReturnPath(path)`          | `(string \| null) => void`          | Set metadata without changing the URL. Deprecated; see [what to use instead](./migration#from-0-6-1-to-0-6-2).                                               |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Snapshot of registered destinations. Do not mutate it.                                                                                                       |
| `registerTarget(key, element)` | Returns `() => void`                | Register a manual destination and return an ownership-safe cleanup.                                                                                          |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | Remove every registration for a key. Deprecated; see [what to use instead](./migration#from-0-6-1-to-0-6-2).                                                 |
| `reset()`                      | `() => void`                        | Hide content and clear `returnPath`. Keep destinations and content's internal state. Deprecated; see [what to use instead](./migration#from-0-6-1-to-0-6-2). |

**Is the content on the page?** `slotKey` only says what is selected. The Slot can be missing or hidden. Use `slotKey !== null && targets.has(slotKey)` to check that the selected Slot is mounted.

**Effect dependencies.** The functions never change, and the returned object changes only when the state does. You can use either as a dependency.

**Re-renders.** The hook updates for any change to this portal, including a Slot registering. To follow only the selection, use [`useSlotKey()`](#use-slot-key).

### Register an external DOM destination

Use this when the destination is an element that React does not render. For everything else, use `Slot`.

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

Return the cleanup function from your effect. It removes only its own registration.

The element must be in the same document as Host, and not inside the portal's own container. Otherwise the move throws an error before anything changes.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

Returns the selected slot and re-renders only when it changes. From 0.6.0.

Use it instead of `usePortal()` when a component only needs to know which slot is selected. This matters in lists where every row mounts a Slot, because `usePortal()` re-renders for each one. To move the content as well, combine it with [`setSlotKey`](#set-slot-key).

## `setSlotKey(key)` {#set-slot-key}

Moves the content from anywhere, such as a router callback or a keyboard shortcut. From 0.6.0.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- You can call it before Host or a Slot mounts.
- Call it from events or effects, not while rendering.
- Do not call it on the server, where requests share the same state.
- It keeps working after `dispose()`. The action from `usePortal()` does not.

## `dispose(): boolean`

Releases the state of an ID you no longer use, in apps that create portals dynamically. Moving, hiding and changing routes do not need it.

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

Returns `true` when the state is gone, and `false` while something still uses it. See [releasing an ID](./guide/lifecycle-safety#dispose) for the rules.

## Public types

Import `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn`, and `TypedPortal` with `import type` from the package root. Internal store and component paths are not public API.
