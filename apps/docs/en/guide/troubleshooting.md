---
description: Diagnose missing content, state resets, focus loss, and iframe reloads.
---

# Troubleshooting

## Content is not visible

The initial `slotKey` is `null` unless you set [`defaultSlot`](../api#default-slot). Check that you selected a slot, for example with `setSlotKey('main')`, and mounted a Slot with that key. Selecting a missing destination leaves the content in a detached container.

Check selection and registration separately. Guard the nullable `slotKey` before looking up its target:

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// No target means no destination is registered.
// target?.isConnected indicates document connection.
```

Here, `Player` is the portal defined by your app. Connected elements can still be hidden by CSS. Check for `display: none` or zero dimensions on it and its ancestors. Manually moving the portal container in developer tools can put the DOM out of sync with library state.

## State resets during a move

- Check whether the factory is called inside a component function.
- Check whether Host is conditionally removed or receives a new key.
- Check whether the content's component type or key changes.
- Confirm that your router actually preserves the shared layout.

Development Strict Mode may run additional Effect setup and cleanup. Distinguish that from remounting during a real move. Check both an uncontrolled input's value and its DOM object identity.

## An iframe reloads or focus disappears

DOM identity alone does not guarantee browser-managed state. Check `moveBefore` support, both elements' `isConnected` status before the move, and a shared `ownerDocument`. Removing the source Slot first or hiding content breaks the connected-move conditions. From 0.6.0, focus is restored after a connected move [without `moveBefore`](./preservation#without-movebefore), but iframes still reload.

Cross-origin iframe content may prevent your application from inspecting its internal state. Test your actual supported browsers and player. See [browser APIs and alternatives](./web-platform) for the conditions.

## Timers or media keep running while hidden

Hiding through the portal does not unmount its React content. Your content can observe `slotKey === null` and stop work as needed, or manage playback state separately. Remember that `slotKey !== null` does not mean the content is actually visible. The [video guide](./video-player) includes a complete pause-on-close example.

## Show content again after `reset()`

Since 0.3.0, mounted Slots stay registered. Call `setSlotKey('main')` to show the content again. To clear the content's internal state, provide an explicit reset action or intentionally remount it with a different key.

## A target registration gets replaced

Check for multiple destinations using the same portal ID and slot key. The last registration wins, and when it goes away the content returns to the previous one still registered. Check the console for development warnings too. For external destinations, use [the returned cleanup function](../api#register-an-external-dom-destination). Mutating the `targets` Map directly bypasses notifications and cleanup.

## Playback controls disagree with the video

Treat native `play`, `pause`, and `ended` events as the source of playback state. Handle the promise returned by `play()`; autoplay policy, source changes, and network errors can reject it. Do not simply invert a boolean when the user clicks. Pause explicitly before closing, and ignore stale play results after source changes or unmounting. A detached video can be paused by the browser even when its DOM identity survives. The live docs example uses MP4 and WebM files and handles retry after playback failure. The [video guide](./video-player) shows a simpler setup using native controls.

## CommonJS types fail with NodeNext

Check the installed library version. Version 0.4.1 supplies `.d.cts` declarations for the `require` export, fixing the mismatch in 0.4.0. Upgrade before adding local type workarounds. See [migration notes](../migration).

## Report a bug

Open a [GitHub issue](https://github.com/kickbelldev/react-preserve-portal/issues) with library, React, and browser versions, a reproduction, Host/Slot lifetime around the move, and `moveBefore` support. Remove private data and credentials from reproductions.
