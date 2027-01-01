---
description: See what survives a move in each browser, what hiding does, and how long the content lives.
---

# How preservation works

`Host` creates one container element and always renders your content into it. Selecting another Slot moves the container. React keeps rendering into the same element, so it has no reason to remount anything.

## What survives?

For a move between two Slots that are both on the page:

|                                                        | Chrome and Edge 133+, Firefox 144+ | Safari and older versions                 |
| ------------------------------------------------------ | ---------------------------------- | ----------------------------------------- |
| DOM nodes, React state, input values, canvas and WebGL | Kept                               | Kept                                      |
| Focus, scroll position, editor cursor                  | Kept                               | [Restored](#without-movebefore)           |
| Video playback                                         | Kept                               | [Kept in most cases](#without-movebefore) |
| Iframe contents, CSS animations                        | Kept                               | Start over                                |
| Fullscreen                                             | Kept                               | Ends                                      |
| Text still being composed, as in Korean or Japanese    | Can be cut off                     | Can be cut off                            |

Other changes keep less:

| What happens                                 | DOM nodes, React state, canvas | Focus, playback, iframes |
| -------------------------------------------- | ------------------------------ | ------------------------ |
| You hide the content with `setSlotKey(null)` | Kept                           | Can be lost              |
| The selected Slot is removed from the page   | Kept                           | Can be lost              |
| `Host` unmounts, or its `key` changes        | Lost                           | Lost                     |

**What you can rely on.** “Kept” and “Restored” are promises: automated tests check them in real browsers, and we treat a break as a bug. “In most cases” and “can” are not promises, so plan for those cases in your app.

**One exception in Firefox.** CSS animations start over if the content contains both an `<iframe>` and the `<style>` that defines their `@keyframes`. Firefox does this with `moveBefore` alone too. Keep that `<style>` outside `Host`.

**Text being composed.** If you can, move the content after the `compositionend` event. A move in the middle can split the syllable, and browsers do not always tell the editor that the composition ended. In our Chromium test, Quill then missed what was typed next until another composition finished.

::: warning Hiding is not pausing
Hidden content stays mounted. Its effects, timers and subscriptions keep running. To stop a video, call `pause()` yourself.
:::

### Browsers without `moveBefore` {#without-movebefore}

Newer browsers have `moveBefore`, which moves an element without resetting it. The library uses it when it can. Safari does not support it as of December 2026, so there the library inserts the container again with `appendChild` and then repairs what the browser dropped. This is new in 0.6.0.

- **Focus** returns to the element that had it. That element receives another `focus` event.
- **Scroll positions** inside the content come back without a scroll animation, except inside a Shadow DOM.
- **Video** keeps playing in most cases. The library lays the content out right after the move, because otherwise Safari can rebuild the video output and make the sound skip or stall for about a second. This was tested in Safari on macOS and in the iOS 27.3 simulator, not on a physical iPhone.

Iframes reload, CSS animations restart and fullscreen ends. The library never calls `play()` or `pause()` for you.

Two repairs also apply to browsers that have `moveBefore`: the text selection in a focused `contenteditable` editor, and scroll positions in Firefox versions that reset them, such as 153 ESR.

## When a move is not a plain move

`moveBefore` only works when the container and the new Slot are both in the same document. The first appearance, hiding and coming back from hiding always use `appendChild`. Moving to another document is not supported.

Moving very large content takes time with any method, because the browser lays it out again. About 10,000 elements took roughly 90 ms in our Chromium test.

## First render

By default, content can mount before its container is on the page. A size measured in the first effect can then be zero, and `autoFocus` can fail. Use `mountWhen="connected"` to wait until the container is on the page. See [lifecycle and ownership](./lifecycle-safety#mount-after-connecting).

## React tree and DOM tree

The content belongs to two trees at once:

- **React context and events** follow `Host`. A Provider placed only around a Slot does not reach the content.
- **CSS inheritance and native DOM events** follow the Slot, where the content really is.

If the Slot belongs to a different React root, that root's event handlers can run too. Text selection and IME input inside a Shadow DOM are not guaranteed.

## Hosts and IDs

- Use one Host per portal. Several Hosts each render their own content but share one selected slot, and development builds warn about it.
- Use fixed IDs. State is stored per ID until the page closes, so do not create a new ID for every render or list item. If you must, release it with [`dispose()`](./lifecycle-safety#dispose).
- Keep Host's `as` tag the same while it is mounted. To change it, give Host a new `key`, which resets the content.

## Accessibility

- Place Slots so that the reading order still makes sense after a move.
- Hiding removes the focused element from the page. Move focus somewhere useful, such as the button that hid the content.
- The library does not add focus trapping or ARIA roles.
