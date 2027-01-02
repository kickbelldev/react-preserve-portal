---
title: Portals and ViewTransition
description: Compare createPortal, React 19.3 ViewTransition and Preserve Portal. See which cards remount and what happens to playback, text and local state.
---

# Portals and ViewTransition

Type a note in any card, increment the counters and start playback. Move all three cards from A to B. Watch the middle card, then check its mount count.

<PortalPlayground compare />

## What changed? {#what-changed}

Each column renders the same component. The indicator compares the input elements before and after a move. The mount count starts at one and increases when a new component instance takes over.

Changing the destination of [createPortal](https://react.dev/reference/react-dom/createPortal) recreates its content. The text clears, the counter resets and the new video starts paused at zero.

The middle card uses React 19.3 [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element). React pairs the outgoing and incoming cards by name. They can look like one moving card even though a new instance mounts. Animating a layout change on the same instance can keep its state.

Preserve Portal moves one container between two slots. The same input and counter survive the move. The animation comes from `Host animate`. [Playback depends on browser support](./guide/preservation#what-survives).
