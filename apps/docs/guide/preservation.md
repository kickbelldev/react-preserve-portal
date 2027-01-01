---
description: See what survives a move in each browser, what hiding does, and how long the content lives.
---

# How preservation works

`Host` creates one container element and always renders your content into it. Selecting another Slot moves the container. React keeps rendering into the same element, so it has no reason to remount anything.

## What survives?

For a move between two Slots that are both on the page:

|                                                        | Chrome and Edge 133+, Firefox 144+         | Safari and older versions                 |
| ------------------------------------------------------ | ------------------------------------------ | ----------------------------------------- |
| DOM nodes, React state, input values, canvas and WebGL | Kept                                       | Kept                                      |
| Focus, scroll position, editor cursor                  | Kept                                       | [Restored](#without-movebefore)           |
| Video playback                                         | Kept                                       | [Kept in most cases](#without-movebefore) |
| Iframe contents, CSS animations                        | Kept                                       | Start over                                |
| Fullscreen                                             | Kept                                       | Ends                                      |
| Text still being composed, as in Korean or Japanese    | Can be [duplicated or split](#composition) | Can be cut off                            |

Other changes keep less:

| What happens                                 | DOM nodes, React state, canvas | Focus, playback, iframes |
| -------------------------------------------- | ------------------------------ | ------------------------ |
| You hide the content with `setSlotKey(null)` | Kept                           | Can be lost              |
| The selected Slot is removed from the page   | Kept                           | Can be lost              |
| `Host` unmounts, or its `key` changes        | Lost                           | Lost                     |

**What you can rely on.** “Kept” and “Restored” are promises: automated tests check them in real browsers, and we treat a break as a bug. “In most cases” and “can” are not promises, so plan for those cases in your app.

**One exception in Firefox.** CSS animations start over if the content contains both an `<iframe>` and the `<style>` that defines their `@keyframes`. Firefox does this with `moveBefore` alone too. Keep that `<style>` outside `Host`.

::: warning Hiding is not pausing
Hidden content stays mounted. Its effects, timers and subscriptions keep running. To stop a video, call `pause()` yourself.
:::

### Text being composed {#composition}

Korean, Japanese and Chinese input methods build one letter from several key presses. Try not to move an editor while that is going on.

- **Chromium** can leave the unfinished letters in a `contenteditable` editor, such as TipTap or Quill. Moving at every key while typing `안` gave `ㅇ아안`. A plain `<input>` stayed correct.
- **Firefox** can split the letter, as in `ㅇㅏㄴ`.
- **Safari** on macOS and an app’s web view on an iPhone kept the text correct in our tests with Korean.

The browsers do this with `moveBefore` alone too. If a move can happen while the user types, wait until the letter is finished:

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// Use this instead of Notes.setSlotKey, also to hide.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // Hiding does not wait.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // Cancel the wait on unmount.
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

Keep the short wait. Firefox can report `compositionend` slightly before the letter arrives, and moving at that moment loses it.

### Browsers without `moveBefore` {#without-movebefore}

Newer browsers have [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore), which moves an element without resetting it. The library uses it when it can. Safari does not support it as of December 2026, so there the library inserts the container again with `appendChild` and then repairs what the browser dropped.

- **Focus** returns to the element that had it. That element receives another `focus` event.
- **Scroll positions** inside the content come back without a scroll animation, except inside a Shadow DOM.
- **Video** keeps playing in most cases. The library lays the content out right after the move, because otherwise Safari can rebuild the video output and make the sound skip or stall for about a second. This was tested in Safari on macOS, in the iOS 27.3 simulator, and in an app’s web view on an iPhone.

Iframes reload, CSS animations restart and fullscreen ends. The library never calls `play()` or `pause()` for you.

Two repairs also apply to browsers that have `moveBefore`: the text selection in a focused `contenteditable` editor, and scroll positions in Firefox versions that reset them, such as 153 ESR.

## When a move is not a plain move

`moveBefore` only works when the container and the new Slot are both in the same document. The first appearance, hiding and coming back from hiding always use `appendChild`. Moving to another document is not supported.

Moving very large content takes time with any method, because the browser lays it out again. About 10,000 elements took roughly 90 ms in our Chromium test.

## React tree and DOM tree

The content belongs to two trees at once:

- **React context and events** follow `Host`. A Provider placed only around a Slot does not reach the content.
- **CSS inheritance and native DOM events** follow the Slot, where the content really is.

## Accessibility

- Place Slots so that the reading order still makes sense after a move.
- Hiding removes the focused element from the page. Move focus somewhere useful, such as the button that hid the content.
- The library does not add focus trapping or ARIA roles.
