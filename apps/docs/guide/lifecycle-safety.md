---
title: Advanced usage
description: Measure content on its first render, use Suspense and Activity, release portal IDs, and see what is not supported.
---

# Advanced usage

You do not need this page for ordinary moves. Read it when you measure content on its first render, use Suspense or Activity, or create portal IDs dynamically.

## Wait until the content is on the page {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

By default (`"immediate"`), content can mount before its container is on the page. With `"connected"`, the first mount waits, so measurements in a layout effect and `autoFocus` work. It affects only the first mount. Later moves and hiding never remount the content.

- Content on the page can still measure zero, for example inside a hidden parent. Use `ResizeObserver` for later size changes.
- Add your own destination elements to the page before you register them. The library watches the document only until the first connection, and it does not watch inside a Shadow DOM.

## Suspense and Activity

What happens depends on which part is inside the hidden boundary:

| Inside the boundary   | Result                                                                              |
| --------------------- | ----------------------------------------------------------------------------------- |
| Host, Slot is outside | The container stays in its Slot. React hides the content and cleans up its effects. |
| The selected Slot     | The Slot can unregister, which removes the content from the page.                   |

Hiding with `setSlotKey(null)` is different: it takes the content off the page but keeps its effects running. If an iframe must not reload, keep its Slot mounted and registered.

`Activity` needs React 19.2 or later.

## Releasing an ID {#dispose}

State is stored per ID until the page closes, so do not create a new ID for every render or list item. If your app does create IDs dynamically, release the ones you no longer need:

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- `dispose()` returns `true` when the state is gone, including when there was none.
- It returns `false` and does nothing while a Host, Slot, hook, subscriber or manual registration remains, even one hidden by Activity.
- Do not call it while rendering, or while components with the same ID are mounting.
- Actions you kept from `usePortal()` throw afterwards. Old cleanup functions do nothing. Mounting the portal again starts with fresh state.

To hide a portal that is still in use, call `setSlotKey(null)` instead.

## What is not supported

- **Other documents.** A destination must be in the same document as Host, so Document Picture-in-Picture windows and iframe documents do not work. React's event listeners would not move with the content.
- **Its own content.** A destination cannot be the portal container or anything inside it.
- **Isolated events across React roots.** If a Slot belongs to another root, that root's event handlers can run too.
- **Shadow DOM text input.** Selection and IME input are not guaranteed there.

The first two are checked before anything moves, and throw an error.
