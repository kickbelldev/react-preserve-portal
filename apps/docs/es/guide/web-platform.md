---
title: APIs del navegador y alternativas
description: Elige CSS, los portales de React, moveBefore, View Transition o Activity según el comportamiento que necesites.
---

# APIs del navegador y alternativas

Esta biblioteca resuelve un solo problema: mover un componente vivo a otro padre. Si solo necesitas cambiar el aspecto de las cosas o dónde aparecen, puede que el navegador o React ya tengan lo que buscas.

## Elige según la tarea {#choose-by-task}

| Tarea                                                   | Empieza por                                                     |
| ------------------------------------------------------- | --------------------------------------------------------------- |
| Cambiar la posición o el orden en un diseño adaptable   | CSS Grid / Flex; comprueba si de verdad hace falta mover el DOM |
| Mostrar un menú o popover por encima de otros elementos | La API Popover nativa y el posicionamiento con CSS              |
| Abrir un modal con gestión del foco                     | `<dialog>` y `showModal()`                                      |
| Ocultar y restaurar pestañas en el mismo lugar          | `Activity` en React 19.2 o posterior                            |
| Renderizar contenido en otro lugar fijo del DOM         | `createPortal` de React DOM                                     |
| Mover el mismo componente y su DOM entre destinos       | React Preserve Portal                                           |

Si cambias el orden con CSS, comprueba que el orden del teclado y del lector de pantalla siga teniendo sentido.

## Cómo usa la biblioteca `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore` es un método del navegador que mueve un elemento sin reiniciarlo. La biblioteca lo usa por ti cuando ambos Slots están en la página, y recurre a `appendChild` en los demás casos. Puedes comprobar si está disponible así:

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

Consulta la [compatibilidad de navegadores en MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility) y [qué se conserva al mover](./preservation#what-survives) con él y sin él.

## Animar un movimiento {#animate-a-move}

En la mayoría de los casos, usa [`<Host animate>`](../api#animate). Funciona en todos los navegadores.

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

## Combinarlo con Activity {#combining-with-activity}

`Activity` (React 19.2) oculta el contenido en su sitio. Conserva el estado y el DOM, y limpia los efectos. No mueve el contenido a otro padre.

Ocultar con `setSlotKey(null)` es distinto: saca el contenido de la página, pero mantiene sus efectos en marcha. Si usas ambos, consulta [Suspense y Activity](./lifecycle-safety#suspense-and-activity).

## Referencias {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
