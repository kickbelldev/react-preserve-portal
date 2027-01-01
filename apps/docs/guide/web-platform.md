---
title: Browser APIs and alternatives
description: Use CSS, a React portal, a popover, a dialog or Activity when you do not need to move a live component.
---

# Browser APIs and alternatives

This library solves one problem: moving a live component to a different parent. If you only need to change how things look or where they appear, the browser or React may already have what you need.

## Choose by task

| Task                                                 | Start with                                                                                                  |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Change position or ordering in a responsive layout   | CSS Grid / Flex; check whether a DOM move is needed at all                                                  |
| Display a menu or popover above other elements       | Native [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) and CSS positioning      |
| Open a modal with focus management                   | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) and `showModal()` |
| Hide and restore tabs in the same location           | [`Activity`](https://react.dev/reference/react/Activity) in React 19.2 or later                             |
| Render content into another, fixed DOM location      | React DOM's [`createPortal`](https://react.dev/reference/react-dom/createPortal)                            |
| Move the same component and DOM between destinations | React Preserve Portal                                                                                       |

If you change the order with CSS, check that the keyboard and screen reader order still makes sense.
