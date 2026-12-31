---
title: SSR & hydration
description: Understand server HTML, client boundaries, and when portal content mounts.
---

# SSR & hydration

The content inside `Host` renders only in the browser, after hydration. On the server, `Host` renders nothing and each `Slot` renders an empty element.

## Client boundaries

In Next.js and other frameworks with React Server Components, put `createPortal()` and the code that uses it in a file with `'use client'`.

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="Note" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- Keep text that search engines need outside Host.
- Give the Slot a size, so the page does not jump when the content appears.

## Data on the server

The server always starts from the initial state: no Slots, and [`defaultSlot`](../api#default-slot) or `null` as the selection. Requests do not see each other's state.

Do not store user or request data under a portal ID, and do not call `Player.setSlotKey()` on the server. Pass data through props as usual.

## Browser-only libraries

Host does not render its content on the server, but the content's file is still imported there. If an editor or map library reads `window` as soon as it is imported, load it with your framework's client-only import, such as `next/dynamic` with `ssr: false`.
