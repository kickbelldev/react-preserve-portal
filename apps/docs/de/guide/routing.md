---
title: Routing
description: Behalte den Player in einem gemeinsamen Layout und wähle sein Ziel anhand der aktuellen Route.
---

# Routing

Setze Host in ein Layout, das über Routen hinweg gemountet bleibt, und lass jede Route einen Slot wählen. Wenn du noch keinen Player gebaut hast, beginne mit [der Video-Anleitung](./video-player).

## Router mit einem gemeinsamen Layout verbinden {#connect-your-router-to-a-shared-layout}

Dieses Layout funktioniert mit jedem Router. Es braucht den aktuellen Pfad, eine Funktion zum Navigieren und die anzuzeigende Seite. In React Router sind das `useLocation().pathname`, `useNavigate()` und `<Outlet />`.

Seiten unter `/watch/` zeigen den großen Player. Verlässt man sie, wandert das Video in den Miniplayer.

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

## Jeden Übergang prüfen {#check-each-transition}

| Aktion                                                                       | Ergebnis                                                                  |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Zuerst die Startseite öffnen                                                 | Kein Slot ist gewählt; der Player ist ausgeblendet.                       |
| `/watch/1` besuchen                                                          | Wählt `main` und merkt sich `/watch/1` als `returnPath`.                  |
| Von `/watch/1` zu einer anderen Route wechseln                               | Wählt `mini`; dasselbe Video wandert in den Miniplayer.                   |
| Den Miniplayer schließen und eine weitere Route außerhalb von watch besuchen | Er bleibt ausgeblendet. Ein Routenwechsel allein öffnet ihn nicht wieder. |
| Wieder eine watch-Route besuchen                                             | Zeigt den Hauptplayer; die Wiedergabe steuert der Benutzer.               |

`returnPath` ist hier gewöhnlicher Zustand dieses Layouts. Das Navigieren übernimmt dein Router; den Player zu verschieben oder auszublenden ändert nie die URL.

## Beide Slots im Layout behalten {#keep-both-slots-in-the-layout}

Hier bleiben beide Slots gemountet, und `hidden` ändert nur ihre Sichtbarkeit. Hätte jede Seite ihren eigenen Slot, könnte der alte verschwinden, bevor es den neuen gibt. Der State bliebe erhalten, aber iframes würden neu laden, und der Fokus könnte verloren gehen.

Ausblenden kann die Wiedergabe unterbrechen, und ältere Browser können sie auch beim Verschieben unterbrechen. Halte die Bedienelemente des Videos verfügbar.

## Wann der Inhalt von vorn beginnt {#when-the-content-starts-over}

- Das gemeinsame Layout wird entfernt.
- Host bekommt einen wechselnden key, etwa `key={pathname}`.
- Der Browser lädt eine neue Seite, statt innerhalb der App zu navigieren.

Mehr dazu unter [Wie der Zustand erhalten bleibt](./preservation).
