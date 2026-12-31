---
title: Browser APIs and alternatives
description: Choose CSS, React portals, moveBefore, View Transition or Activity for the behavior you need.
---

# Browser APIs and alternatives

This library solves one problem: moving a live component to a different parent. If you only need to change how things look or where they appear, the browser or React may already have what you need.

## Choose by task

| Task                                                 | Start with                                                 |
| ---------------------------------------------------- | ---------------------------------------------------------- |
| Change position or ordering in a responsive layout   | CSS Grid / Flex; check whether a DOM move is needed at all |
| Display a menu or popover above other elements       | Native Popover API and CSS positioning                     |
| Open a modal with focus management                   | `<dialog>` and `showModal()`                               |
| Hide and restore tabs in the same location           | `Activity` in React 19.2 or later                          |
| Render content into another, fixed DOM location      | React DOM's `createPortal`                                 |
| Move the same component and DOM between destinations | React Preserve Portal                                      |

If you change the order with CSS, check that the keyboard and screen reader order still makes sense.

## How the library uses `moveBefore`

`moveBefore` is a browser method that moves an element without resetting it. The library uses it for you when both Slots are on the page, and falls back to `appendChild` otherwise. You can check for support like this:

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

See [browser support on MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility), and [what survives a move](./preservation#what-survives) with and without it.

## Animate a move

For most cases, use [`<Host animate>`](../api#animate). It works in every browser.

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

## Combining with Activity

`Activity` (React 19.2) hides content in place. It keeps the state and DOM, and cleans up effects. It does not move content to another parent.

Hiding with `setSlotKey(null)` is different: it takes the content off the page but keeps its effects running. If you use both, see [Suspense and Activity](./lifecycle-safety#suspense-and-activity).

## References

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
