---
title: Lifecycle and ownership
description: Rules for first measurements, Suspense and Activity, manual destinations, and disposing portal IDs.
---

# Lifecycle and ownership

You do not need this page for ordinary moves. Read it when you measure content on its first render, use Suspense or Activity, register your own DOM elements, or create portal IDs dynamically.

One rule explains most of it: React owns what is **inside** Host's container, and the library owns **where** the container is.

## Keep Slots empty

A Slot does not accept `children` or `dangerouslySetInnerHTML`; both are type errors and throw at runtime. React would overwrite the portal content when it updated them. Put loading indicators and placeholders next to the Slot. Code outside React must not change a Slot's `textContent` or `innerHTML` either.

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

`setSlotKey(null)` and `reset()` also remove the content from the page. If an iframe must not reload, keep its Slot mounted and registered.

`Activity` needs React 19.2 or later. With React 19.0 or 19.1, use version 0.4.1 or later of this library, which fixes removing a hidden Host.

## Registering your own elements

Each registration is separate, even for the same element and key. The cleanup function removes only its own registration, so an old cleanup never removes a newer one. `targets` is a read-only snapshot, and it changes only when a destination element changes.

## Releasing an ID {#dispose}

State is stored per ID until the page closes. If your app creates IDs dynamically, release the ones you no longer need:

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

To hide a portal that is still in use, call `reset()` instead.

## What is not supported

- **Other documents.** A destination must be in the same document as Host, so Document Picture-in-Picture windows and iframe documents do not work. React's event listeners would not move with the content.
- **Its own content.** A destination cannot be the portal container or anything inside it.
- **Isolated events across React roots.** If a Slot belongs to another root, that root's event handlers can run too.
- **Shadow DOM text input.** Selection and IME input are not guaranteed there.

The first two are checked before anything moves, and throw an error.
