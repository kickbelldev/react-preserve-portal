---
title: Routing
description: Keep the player in a shared layout and select its destination from the current route.
---

# Routing

Put Host in a layout that stays mounted across routes, and let each route choose a Slot. If you have not built a player yet, start with [the video guide](./video-player).

## Connect your router to a shared layout

This layout works with any router. It needs the current path, a function to navigate, and the page to show. In React Router, those are `useLocation().pathname`, `useNavigate()` and `<Outlet />`.

Pages under `/watch/` show the full player. Leaving them moves the video to the mini player.

```tsx [PlayerLayout.tsx]
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({ id: 'routed-player', slots: ['main', 'mini'] })

type Props = {
  pathname: string
  navigate: (path: string) => void
  children: ReactNode
}

export function PlayerLayout({ pathname, navigate, children }: Props) {
  const { slotKey, setSlotKey } = Player.usePortal()
  const [returnPath, setReturnPath] = useState<string | null>(null)
  const watching = pathname.startsWith('/watch/')
  const wasWatching = useRef(false)
  const video = useRef<HTMLVideoElement>(null)

  if (watching && returnPath !== pathname) setReturnPath(pathname)

  useEffect(() => {
    if (watching) {
      setSlotKey('main')
    } else if (wasWatching.current) {
      setSlotKey('mini')
    }
    wasWatching.current = watching
  }, [pathname, watching, setSlotKey])

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <>
      <Player.Host mountWhen="connected">
        <video
          ref={video}
          src="/video.mp4"
          controls
          playsInline
          style={{ width: '100%' }}
        />
      </Player.Host>
      {children}
      <section hidden={!watching} aria-label="Full player">
        <Player.Slot slotKey="main" />
      </section>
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
        {returnPath && (
          <button onClick={() => navigate(returnPath)}>Return to video</button>
        )}
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </>
  )
}
```

## Check each transition

| Action                                                    | Result                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| Open the home route first                                 | No Slot is selected; the player is hidden.                  |
| Visit `/watch/1`                                          | Select `main` and remember `/watch/1` as `returnPath`.      |
| Navigate from `/watch/1` to another route                 | Select `mini`; the same video moves into the mini player.   |
| Close the mini player, then visit another non-watch route | Keep it hidden. Merely changing a route does not reopen it. |
| Visit a watch route again                                 | Show the main player; playback is controlled by the user.   |

`returnPath` here is ordinary state in this layout. Your router does the navigation; moving or hiding the player never changes the URL.

## Keep both Slots in the layout

Both Slots stay mounted here, and `hidden` only changes whether they are visible. If each page had its own Slot instead, the old one could disappear before the new one exists. The state would survive, but iframes would reload and focus could be lost.

Hiding can interrupt playback, and older browsers can interrupt it during a move. Keep the video's controls available.

## When the content starts over

- The shared layout unmounts.
- Host gets a changing key, such as `key={pathname}`.
- The browser loads a new page instead of navigating inside the app.

See [how preservation works](./preservation) for details.
