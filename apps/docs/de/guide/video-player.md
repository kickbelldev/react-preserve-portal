---
title: Videoplayer
description: Teile ein einziges video-Element zwischen großem Player und Miniplayer und pausiere es beim Schließen ausdrücklich.
---

# Videoplayer

Setze ein `<video>` in Host und je einen Slot für die große Ansicht und den Miniplayer. Die Bibliothek verschiebt den Player. Abspielen, Pausieren und Schließen bleiben in deiner Hand.

## Ein vollständiges Beispiel {#a-complete-example}

[Installiere das Paket](./quick-start) und lege ein Video unter `/video.mp4` ab, oder ändere `src` auf deine eigene URL. In einer Vite-App ist diese Datei `public/video.mp4`.

Starte das Video und klicke dann auf **Show in mini**.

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

## Beide Slots gemountet lassen {#keep-both-slots-mounted}

Der Miniplayer verwendet `hidden`. Das blendet ihn aus, ohne seinen Slot von der Seite zu entfernen. Auch der Haupt-Slot bleibt. Beim Verschieben zwischen zwei Slots auf der Seite bleibt am meisten erhalten, auch die Wiedergabe.

`mountWhen="connected"` wartet, bis der erste Slot auf der Seite ist, bevor das Video gemountet wird. Auf spätere Verschiebungen hat es keinen Einfluss.

## Schließen und wieder öffnen {#closing-and-reopening}

**Close player** ruft `setSlotKey(null)` auf und blendet das Video aus. Die Komponente `Video` sieht `slotKey === null` und pausiert. **Show in main** holt dasselbe Video an derselben Position zurück, und mit einem Druck auf Abspielen geht es weiter.

Die Bibliothek pausiert nie für dich. Ohne diesen Effekt könnte der Ton eines geschlossenen Videos weiterlaufen.

## Wenn du eigene Bedienelemente baust {#if-you-build-your-own-controls}

Verlass dich auf die Ereignisse `play`, `pause` und `ended` des Videos, und behandle ein abgelehntes `play()`. Siehe [Fehlerbehebung](./troubleshooting#playback-controls-disagree-with-the-video).

## Was du erwarten kannst {#what-to-expect}

- **Verschieben** lässt das Video weiterlaufen. Ältere Browser können es trotzdem unterbrechen, also biete immer eine Möglichkeit zum Abspielen an. Sieh nach, [was erhalten bleibt](./preservation#what-survives).
- **Ausblenden** kann die Wiedergabe unterbrechen.
- **Eine Änderung von `src`** lädt ein anderes Video, auch im selben Element.

Probiere die [Demo](../playground) aus, oder mach mit dem [Routing](./routing) weiter, um den Slot anhand der URL zu wählen.
