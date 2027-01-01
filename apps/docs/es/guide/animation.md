---
title: Animación
description: Anima los movimientos y el ocultado con Host animate, o toda la página con una View Transition.
---

# Animación

Host desliza y escala el contenido desde el Slot antiguo hasta el nuevo. Funciona con cualquier contenido y no necesita otra biblioteca.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## Qué se ve {#what-you-see}

| Situación                            | Qué se ve                                                                                       |
| ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Mover a otro Slot                    | Se mueve durante 450 ms y se pasa ligeramente antes de asentarse, `cubic-bezier(.2,.9,.3,1.08)` |
| Ocultar, o volver a mostrar          | Se funde durante la mitad de la duración.                                                       |
| Mover de nuevo antes de que termine  | Continúa desde donde está el contenido en ese momento                                           |
| Slots de distinto tamaño             | Escala de manera uniforme hasta ajustarse al ancho, así que el texto y el vídeo no se deforman  |
| El usuario prefiere menos movimiento | Sin animación                                                                                   |
| Salir de un padre oculto             | Sin animación                                                                                   |

**Mientras se desvanece**, el contenido permanece en la página, pero ignora los clics y el teclado, y pierde el foco si lo tenía. `slotKey` pasa a ser `null` de inmediato, así que el código que pausa un vídeo con `null` no se retrasa. Si se desmonta el propio Slot seleccionado, el contenido se quita al instante.

**Si la altura del contenido cambia con su ancho**, la altura adicional se va revelando durante el movimiento. La altura que se pierde desaparece al comienzo del movimiento.

**El contenido se pinta por encima de la página mientras se mueve**, así que los elementos que vienen después en el documento no lo tapan por el camino. Para elegir tú el nivel, define `zIndex` en el `style` de Host. Si el nuevo Slot está dentro de un elemento con `overflow: hidden` o con su propio contexto de apilamiento (como `position: fixed` o un `z-index`), el contenido permanece dentro de ese elemento. Usa una [View Transition](#view-transition) si debe cruzar un límite así.

**Rendimiento.** La biblioteca mide una vez antes y otra después de un movimiento, no en cada fotograma. La animación solo cambia `transform`, `opacity` y `clip-path`, así que no provoca recálculos de layout mientras se reproduce. Sin `animate`, no se mide nada.

## View Transition {#view-transition}

Usa la View Transition del navegador cuando otras partes de la página deban animarse junto con el movimiento. Llama a esto desde un manejador de clic con el `setSlotKey` de `Player.usePortal()`:

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` hace que React se actualice antes de que el navegador tome su instantánea. Los movimientos normales no lo necesitan. En navegadores sin View Transition, o con movimiento reducido, el contenido se mueve sin animación. Puedes probarlo en la [demo](../playground).
