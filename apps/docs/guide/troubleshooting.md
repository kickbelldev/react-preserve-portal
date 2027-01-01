---
description: Fix missing content, state that resets, lost focus, and iframes that reload.
---

# Troubleshooting

## Nothing appears

Check these in order:

1. **Is a slot selected?** Without [`defaultSlot`](../api#default-slot), content stays hidden until you call `setSlotKey('main')`.
2. **Is a Slot with that key mounted?** You can select a slot before it exists, but the content appears only once it does.
3. **Is the Slot visible?** Look for `display: none` or a zero size on the Slot and its parents.

This tells you which one it is:

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

Do not drag the portal container around in developer tools. The library does not notice, and its state no longer matches the page.

## State resets when the content moves

Something is remounting the content. Common causes:

- `createPortal()` is called inside a component. Move it outside.
- Host is rendered conditionally, or its `key` changes.
- The content's own component type or `key` changes.
- The router replaces the layout that contains Host.

In development, Strict Mode runs effects an extra time. That is not a remount. To be sure, check whether an uncontrolled input keeps its text.

## An iframe reloads or focus is lost

Iframes keep their page only when all of these are true:

- the browser supports `moveBefore` (Safari does not)
- both Slots are on the page at the moment of the move
- the content is not hidden in between

So keep both Slots mounted, and do not remove the old one first. From 0.6.0, focus is [restored in Safari too](./preservation#without-movebefore), but iframes still reload there.

## A video or timer keeps running while hidden

Hiding does not unmount the content. Stop the work yourself when `slotKey` becomes `null`. The [video guide](./video-player) has a complete example.

A slot can also be selected while its Slot is not visible, so `slotKey !== null` does not mean that people can see the content.

## Showing content again after hiding it {#showing-content-again-after-reset}

Call `setSlotKey('main')`. Slots stay registered after `setSlotKey(null)`.

`setSlotKey(null)` does not clear the state inside your content. To do that, add a reset action to the content or change its `key`.

## Content appears in the wrong Slot

Check whether two mounted Slots use the same portal ID and slot key. The last one registered wins. When it unmounts, the content returns to the previous one. Development builds log a warning for undeclared slot keys and for several Hosts with one ID.

If you register elements yourself, use [the cleanup function that `registerTarget` returns](../api#register-an-external-dom-destination), and never change the `targets` map directly.

## Playback controls disagree with the video

- Take the state from the video's `play`, `pause` and `ended` events. Do not flip a boolean on click.
- Handle the promise that `play()` returns. Autoplay rules, a new source or a network error can reject it.
- Pause before you close the player. The browser can pause a hidden video on its own.
- Ignore the result of an old `play()` call after the source changes.

The [video guide](./video-player) avoids most of this by using the browser's own controls.

## CommonJS type errors with NodeNext

Upgrade to 0.4.1 or later. Version 0.4.0 shipped the wrong declaration format for `require`. See the [migration notes](../migration).

## Report a bug

Open a [GitHub issue](https://github.com/kickbelldev/react-preserve-portal/issues) with:

- the versions of the library, React and the browser
- code that reproduces the problem
- which Host and Slots are mounted before and after the move

Leave out private data and credentials.
