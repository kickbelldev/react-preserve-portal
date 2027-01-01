---
title: Animation
description: Animate moves and hiding with Host animate, or the whole page with a View Transition.
---

# Animation

Host slides and scales the content from the old Slot to the new one. It works with any content and needs no other library.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## What you see {#what-you-see}

| Situation                       | What you see                                                            |
| ------------------------------- | ----------------------------------------------------------------------- |
| Moving to another Slot          | Moves for 450 ms with a slight overshoot, `cubic-bezier(.2,.9,.3,1.08)` |
| Hiding, or showing again        | Fades for half the duration.                                            |
| Moving again before it ends     | Continues from where the content is now                                 |
| Slots of different sizes        | Scales evenly to match the width, so text and video are not distorted   |
| The user prefers reduced motion | No animation                                                            |
| Moving out of a hidden parent   | No animation                                                            |

**While fading out**, the content stays on the page but ignores clicks and the keyboard, and loses focus if it had it. `slotKey` becomes `null` right away, so code that pauses a video on `null` is not delayed. If the selected Slot itself unmounts, the content is removed at once.

**If the content's height changes with its width**, extra height is revealed during the move. Lost height disappears at the start of the move.

**The content is painted over the page while it moves**, so elements later in the document do not cover it on the way. To choose the level yourself, set `zIndex` in the `style` of Host. If the new Slot is inside an element with `overflow: hidden` or its own stacking context (such as `position: fixed`, or a `z-index`), the content stays within that element. Use a [View Transition](#view-transition) if it must cross such a boundary.

**Performance.** The library measures once before and once after a move, not on every frame. The animation changes only `transform`, `opacity` and `clip-path`, so it causes no layout while it plays. Without `animate`, nothing is measured.

## View Transition {#view-transition}

Use the browser's View Transition instead when other parts of the page should animate along with the move. Call this from a click handler with the `setSlotKey` from `Player.usePortal()`:

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` makes React update before the browser takes its snapshot. Ordinary moves do not need it. In browsers without View Transition, or with reduced motion, the content moves without an animation. You can try it in the [playground](../playground).
