# react-preserve-portal

[![npm version](https://badgen.net/npm/v/@charley-kim/react-preserve-portal)](https://www.npmjs.com/package/@charley-kim/react-preserve-portal)
[![license](https://badgen.net/npm/license/@charley-kim/react-preserve-portal)](https://github.com/kickbelldev/react-preserve-portal/blob/main/LICENSE)

**Move a React component to another place on the page without remounting it.**
The video keeps playing, the input keeps its text, and the state stays.

[![A card with a playing video, a note and a counter moves from a main view to a mini player and back. The video keeps playing and the values stay.](https://raw.githubusercontent.com/kickbelldev/react-preserve-portal/main/assets/media/demo.gif)](https://kickbelldev.github.io/react-preserve-portal/playground.html)

[**Try it live**](https://kickbelldev.github.io/react-preserve-portal/playground.html)
· [Compare with createPortal and React 19.3 ViewTransition](https://kickbelldev.github.io/react-preserve-portal/compare.html)
· [Documentation](https://kickbelldev.github.io/react-preserve-portal/)
· [한국어 문서](https://kickbelldev.github.io/react-preserve-portal/ko/)

## Why

When a component moves to a different parent, React unmounts it and mounts a new
one. A video starts over, a half-written note disappears, and a map or canvas
loads again. Changing the container of React's own `createPortal` does the same.

This library renders your component once and moves its DOM node between the
places you choose. Use it for mini players, editors, maps, canvases and WebGL
scenes.

- About 3 kB gzipped, with no dependencies besides React
- React 18 and 19, with typed slot names
- Optional move animation with `<Host animate>`
- Tested in Chromium, Firefox and WebKit

## Install

```sh
npm install @charley-kim/react-preserve-portal
```

## Quick start

Paste this into `App.tsx`. In Next.js, add `'use client'` at the top.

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

Type a note, click the counter, then select **Show in mini**. Both values move
with the component. They also survive **Hide**.

| Part                | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `createPortal()`    | Defines the portal and its slots. Call it once, outside components.    |
| `Panel.Host`        | Holds the content. Keep it mounted for as long as the content lives.   |
| `Panel.Slot`        | Marks a place where the content can appear. Leave it empty.            |
| `Panel.usePortal()` | Gives you `setSlotKey(key)` to move the content, or `null` to hide it. |

## Common tasks

**Animate the move**

```tsx
<Panel.Host animate>
  <Editor />
</Panel.Host>
```

**Move from outside React**, such as a router callback or a keyboard shortcut

```tsx
Panel.setSlotKey('mini')
```

See the [API reference](https://kickbelldev.github.io/react-preserve-portal/api.html) for every option.

## What is kept

|                                       | Chrome, Edge, Firefox | Safari             |
| ------------------------------------- | --------------------- | ------------------ |
| DOM nodes, React state, input values  | Kept                  | Kept               |
| Focus, scroll position, editor cursor | Kept                  | Restored           |
| Video playback                        | Kept                  | Kept in most cases |
| Iframe contents                       | Kept                  | Reloaded           |

This applies to moves between two slots that are both on the page. Chrome and
Edge 133+ and Firefox 144+ move the node with the browser's `moveBefore`. Older
versions behave like Safari. Safari was tested on macOS and in the iOS 27.3
simulator, and an app's web view on an iPhone.

If a move can happen while the user types Korean, Japanese or Chinese in an
editor, [wait until the letter is finished](https://kickbelldev.github.io/react-preserve-portal/guide/preservation.html#composition).

- **Hiding** keeps the component mounted, so its state stays and its effects keep
  running. Playback can be interrupted, so pause media yourself when you hide it.
- **Unmounting `Host`** ends the preservation, like any other React component.
- **Server rendering:** the content renders only in the browser. Keep content that
  search engines need outside `Host`.

[How preservation works](https://kickbelldev.github.io/react-preserve-portal/guide/preservation.html)
explains the details and the remaining limits.

## Guides

- [Mini player](https://kickbelldev.github.io/react-preserve-portal/guide/video-player.html)
  and [routing](https://kickbelldev.github.io/react-preserve-portal/guide/routing.html)
- [Animation](https://kickbelldev.github.io/react-preserve-portal/guide/animation.html)
- [Server rendering](https://kickbelldev.github.io/react-preserve-portal/guide/ssr.html)
- [Advanced usage](https://kickbelldev.github.io/react-preserve-portal/guide/lifecycle-safety.html)
- [When CSS or a browser API is enough](https://kickbelldev.github.io/react-preserve-portal/guide/web-platform.html)
- [Troubleshooting](https://kickbelldev.github.io/react-preserve-portal/guide/troubleshooting.html)
- [Upgrading from an older version](https://kickbelldev.github.io/react-preserve-portal/migration.html)
  and the [changelog](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md)

To contribute, see [CONTRIBUTING](https://github.com/kickbelldev/react-preserve-portal/blob/main/CONTRIBUTING.md).

## License

MIT
