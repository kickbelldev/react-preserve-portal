---
title: Reproductor de vídeo
description: Comparte un único elemento video entre un reproductor completo y un minirreproductor, con pausa explícita al cerrar.
---

# Reproductor de vídeo

Pon un `<video>` en Host, y un Slot para la vista completa y otro para el minirreproductor. La biblioteca mueve el reproductor. Reproducir, pausar y cerrar siguen en tus manos.

## Un ejemplo completo {#a-complete-example}

[Instala el paquete](./quick-start) y coloca un vídeo en `/video.mp4`, o cambia `src` por tu propia URL. En una aplicación de Vite, ese archivo es `public/video.mp4`.

Reproduce el vídeo y pulsa **Show in mini**.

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

## Mantén montados ambos Slots {#keep-both-slots-mounted}

El minirreproductor usa `hidden`, que lo oculta sin quitar su Slot de la página. El Slot principal también permanece. Un movimiento entre dos Slots que están en la página es el que más conserva, incluida la reproducción.

`mountWhen="connected"` espera a que el primer Slot esté en la página antes de montar el vídeo. No afecta a los movimientos posteriores.

## Cerrar y volver a abrir {#closing-and-reopening}

**Close player** llama a `setSlotKey(null)`, que oculta el vídeo. El componente `Video` ve `slotKey === null` y lo pausa. **Show in main** devuelve el mismo vídeo en la misma posición, y quien lo ve pulsa Reproducir para continuar.

La biblioteca nunca pausa por ti. Sin ese efecto, un vídeo cerrado podría seguir sonando.

## Si creas tus propios controles {#if-you-build-your-own-controls}

Usa los eventos `play`, `pause` y `ended` del vídeo como fuente de verdad, y gestiona el rechazo de `play()`. Consulta [solución de problemas](./troubleshooting#playback-controls-disagree-with-the-video).

## Qué esperar {#what-to-expect}

- **Mover** mantiene el vídeo en reproducción. Los navegadores antiguos aún pueden interrumpirlo, así que deja siempre una forma de pulsar Reproducir. Consulta [qué se conserva](./preservation#what-survives).
- **Ocultar** puede interrumpir la reproducción.
- **Cambiar `src`** carga otro vídeo, incluso en el mismo elemento.

Prueba la [demo](../playground), o sigue con el [enrutamiento](./routing) para elegir el slot según la URL.
