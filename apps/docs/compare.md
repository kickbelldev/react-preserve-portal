---
title: Compare with React DOM
description: Move the same component between two containers with React DOM and Preserve Portal. Compare local state, input values and video playback.
---

# Compare with React DOM

Type in either card to edit both notes. Add one to both counters, play the videos, then move both cards from A to B.

<PortalPlayground compare />

## What changed? {#what-changed}

The two cards use the same component. The indicator above each card checks whether its input is still the same DOM node.

When the destination changes, [React DOM](https://react.dev/reference/react-dom/createPortal) recreates the portal content. The note clears, the counter returns to zero and the new video starts at the beginning.

Preserve Portal moves the existing container. The input and React state stay with it. [Video playback depends on the browser](./guide/preservation#what-survives).
