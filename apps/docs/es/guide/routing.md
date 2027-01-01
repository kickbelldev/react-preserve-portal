---
title: Enrutamiento
description: Mantén el reproductor en un layout compartido y elige su destino según la ruta actual.
---

# Enrutamiento

Pon Host en un layout que permanezca montado entre rutas, y deja que cada ruta elija un Slot. Si aún no has creado un reproductor, empieza por [la guía de vídeo](./video-player).

## Conecta tu router a un layout compartido {#connect-your-router-to-a-shared-layout}

Este layout funciona con cualquier router. Necesita la ruta actual, una función para navegar y la página que se va a mostrar. En React Router son `useLocation().pathname`, `useNavigate()` y `<Outlet />`.

Las páginas bajo `/watch/` muestran el reproductor completo. Al salir de ellas, el vídeo pasa al minirreproductor.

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

## Comprueba cada transición {#check-each-transition}

| Acción                                                          | Resultado                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Abrir primero la página de inicio                               | No hay ningún Slot seleccionado; el reproductor está oculto.              |
| Visitar `/watch/1`                                              | Selecciona `main` y recuerda `/watch/1` como `returnPath`.                |
| Navegar de `/watch/1` a otra ruta                               | Selecciona `mini`; el mismo vídeo pasa al minirreproductor.               |
| Cerrar el minirreproductor y visitar otra ruta que no sea watch | Sigue oculto. Cambiar de ruta no basta para volver a abrirlo.             |
| Visitar de nuevo una ruta watch                                 | Muestra el reproductor principal; la reproducción la controla el usuario. |

Aquí `returnPath` es un estado normal de este layout. De navegar se encarga tu router; mover u ocultar el reproductor nunca cambia la URL.

## Mantén ambos Slots en el layout {#keep-both-slots-in-the-layout}

Aquí los dos Slots permanecen montados, y `hidden` solo cambia si son visibles. Si cada página tuviera su propio Slot, el antiguo podría desaparecer antes de que exista el nuevo. El estado se conservaría, pero los iframes se recargarían y podría perderse el foco.

Ocultar puede interrumpir la reproducción, y los navegadores antiguos pueden interrumpirla durante un movimiento. Mantén disponibles los controles del vídeo.

## Cuándo el contenido empieza de cero {#when-the-content-starts-over}

- Se desmonta el layout compartido.
- Host recibe una key que cambia, como `key={pathname}`.
- El navegador carga una página nueva en lugar de navegar dentro de la aplicación.

Consulta [cómo se conserva el estado](./preservation) para más detalles.
