---
title: Quick start
description: Install the package, then move one editor between two destinations in a complete React example.
---

# Quick start

Move an input and a counter between two places on the page. You need no video file, router or other library.

## 1. Install {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

You need an app with React and React DOM 18 or later. With TypeScript, use 5 or later.

## 2. Add the example {#add-the-example}

Paste this into `App.tsx`. In Next.js, add `'use client'` at the top. Keep `createPortal()` outside the component; calling it inside would remount the content on every render.

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="Note" defaultValue="Edit this before moving" />
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>Main view</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>Mini view</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>
      <button onClick={() => setSlotKey(null)}>Hide</button>
    </main>
  )
}
```

## 3. Check the result {#check-the-result}

1. Edit the note and increment the counter in the main area.
2. Select **Show in mini**. Both values should follow the content.
3. Select **Hide**, then **Show in main**. The values should still be there.

There is only one `Editor`, inside Host. Slots mark where it can appear and stay empty, so put headings and placeholders next to them.

## Good to know

- **Starting slot.** `defaultSlot: 'main'` shows the content from the start. Without it, the content is hidden until you call `setSlotKey`.
- **Host's lifetime.** The values last as long as Host stays mounted.
- **Slots can come later.** You can select a slot before its Slot mounts. The content appears when it does.
- **One ID per portal.** Give each portal its own `id`.
- **Measuring or autofocus.** If the content does either when it first renders, add [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) to Host.

Next, build [a mini player](./video-player), connect it to [routing](./routing), or look up the [API](../api).
