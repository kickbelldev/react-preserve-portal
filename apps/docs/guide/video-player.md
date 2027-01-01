---
title: Video player
description: Share one video element between a full player and a mini player, with explicit pause on close.
---

# Video player

Put one `<video>` in Host, and one Slot each for the full view and the mini player. The library moves the player. Playing, pausing and closing stay in your hands.

## A complete example

[Install the package](./quick-start), then put a video at `/video.mp4` or change `src` to your own URL. In a Vite app, that file is `public/video.mp4`.

Play the video, then select **Show in mini**.

```tsx [App.tsx]
import { useEffect, useRef } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({
  id: 'video-player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const slotKey = Player.useSlotKey()

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <video
      ref={video}
      src={src}
      controls
      playsInline
      preload="metadata"
      aria-label="Example video"
      style={{ display: 'block', width: '100%' }}
    />
  )
}

export default function App() {
  const { slotKey, setSlotKey } = Player.usePortal()

  return (
    <main>
      <Player.Host mountWhen="connected">
        <Video src="/video.mp4" />
      </Player.Host>

      <h1>Watch</h1>
      <Player.Slot slotKey="main" style={{ maxWidth: 720, minHeight: 180 }} />
      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>

      <aside
        hidden={slotKey !== 'mini'}
        aria-label="Mini player"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          width: 'min(320px, 90vw)',
        }}
      >
        <Player.Slot slotKey="mini" />
        <button onClick={() => setSlotKey('main')}>Return to main</button>
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </main>
  )
}
```

## Keep both Slots mounted

The mini player uses `hidden`, which hides it without removing its Slot from the page. The main Slot stays too. A move between two Slots on the page keeps the most, including playback.

`mountWhen="connected"` waits until the first Slot is on the page before it mounts the video. It does not affect later moves.

## Closing and reopening

**Close player** calls `setSlotKey(null)`, which hides the video. The `Video` component sees `slotKey === null` and pauses. **Show in main** brings the same video back at the same position, and the viewer presses Play to continue.

The library never pauses for you. Without that effect, a closed video could keep playing its sound.

## If you build your own controls

Use the video's `play`, `pause` and `ended` events as the source of truth, and handle a rejected `play()`. See [troubleshooting](./troubleshooting#playback-controls-disagree-with-the-video).

## What to expect

- **Moving** keeps the video playing. Older browsers can still interrupt it, so always leave a way to press Play. See [what survives](./preservation#what-survives).
- **Hiding** can interrupt playback.
- **Changing `src`** loads a different video, even in the same element.

Try the [playground](../playground), or continue with [routing](./routing) to choose the slot from the URL.
