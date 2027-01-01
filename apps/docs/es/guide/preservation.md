---
title: Cómo se conserva el estado
description: Descubre qué se conserva al mover en cada navegador, qué ocurre al ocultar y cuánto vive el contenido.
---

# Cómo se conserva el estado

`Host` crea un elemento contenedor y siempre renderiza tu contenido en él. Al seleccionar otro Slot, se mueve el contenedor. React sigue renderizando en el mismo elemento, así que no tiene motivo para volver a montar nada.

## ¿Qué se conserva? {#what-survives}

En un movimiento entre dos Slots que están en la página:

|                                                                       | Chrome y Edge 133+, Firefox 144+            | Safari y versiones anteriores                                 |
| --------------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------- |
| Nodos del DOM, estado de React, valores de los campos, canvas y WebGL | Se conservan                                | Se conservan                                                  |
| Foco, posición de desplazamiento, cursor del editor                   | Se conservan                                | [Se restauran](#without-movebefore)                           |
| Reproducción de vídeo                                                 | Se conserva                                 | [Se conserva en la mayoría de los casos](#without-movebefore) |
| Contenido de iframes, animaciones CSS                                 | Se conservan                                | Empiezan de cero                                              |
| Pantalla completa                                                     | Se conserva                                 | Termina                                                       |
| Texto que aún se está componiendo, como en coreano o japonés          | Puede [duplicarse o partirse](#composition) | Puede interrumpirse                                           |

Otros cambios conservan menos:

| Qué ocurre                                  | Nodos del DOM, estado de React, canvas | Foco, reproducción, iframes |
| ------------------------------------------- | -------------------------------------- | --------------------------- |
| Ocultas el contenido con `setSlotKey(null)` | Se conservan                           | Pueden perderse             |
| El Slot seleccionado se quita de la página  | Se conservan                           | Pueden perderse             |
| `Host` se desmonta o cambia su `key`        | Se pierden                             | Se pierden                  |

**En qué puedes confiar.** «Se conservan» y «Se restauran» son promesas: las comprobamos con pruebas automáticas en navegadores reales y, si dejan de cumplirse, lo tratamos como un error. «En la mayoría de los casos» y «puede» no son promesas, así que tenlo en cuenta en tu aplicación.

**Una excepción en Firefox.** Las animaciones CSS empiezan de cero si el contenido incluye a la vez un `<iframe>` y el `<style>` que define sus `@keyframes`. En Firefox ocurre también solo con `moveBefore`. Deja ese `<style>` fuera de `Host`.

::: warning Ocultar no es pausar
El contenido oculto sigue montado. Sus efectos, temporizadores y suscripciones siguen activos. Para detener un vídeo, llama tú mismo a `pause()`.
:::

### Texto en composición {#composition}

Los métodos de entrada de coreano, japonés y chino forman una letra con varias pulsaciones. Procura no mover un editor mientras tanto.

- **Chromium** puede dejar letras sin terminar en un editor `contenteditable`, como TipTap o Quill. Al mover en cada tecla mientras se escribía `안`, el resultado fue `ㅇ아안`. Un `<input>` normal se mantuvo correcto.
- **Firefox** puede partir la letra, como en `ㅇㅏㄴ`.
- **Safari** en macOS y la vista web de una aplicación en un iPhone mantuvieron el texto correcto en nuestras pruebas con coreano.

Los navegadores hacen lo mismo solo con `moveBefore`. Si un movimiento puede ocurrir mientras el usuario escribe, espera a que la letra esté terminada:

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// Úsala en lugar de Notes.setSlotKey, también para ocultar.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // Ocultar no espera.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // Cancela la espera al desmontar.
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

Conserva la breve espera. Firefox puede avisar con `compositionend` un poco antes de que llegue la letra, y mover en ese momento la pierde.

### Navegadores sin `moveBefore` {#without-movebefore}

Los navegadores más recientes tienen [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore), que mueve un elemento sin reiniciarlo. La biblioteca lo usa siempre que puede. Safari no lo admite a fecha de diciembre de 2026, así que allí la biblioteca vuelve a insertar el contenedor con `appendChild` y luego repara lo que el navegador haya descartado.

- **El foco** vuelve al elemento que lo tenía. Ese elemento recibe otro evento `focus`.
- **Las posiciones de desplazamiento** dentro del contenido vuelven sin animación, excepto dentro de un Shadow DOM.
- **El vídeo** sigue reproduciéndose en la mayoría de los casos. La biblioteca recalcula el layout del contenido justo después del movimiento, porque de lo contrario Safari puede reconstruir la salida de vídeo y hacer que el sonido salte o se detenga alrededor de un segundo. Se ha probado en Safari para macOS, en el simulador de iOS 27.3 y en la vista web de una aplicación en un iPhone.

Los iframes se recargan, las animaciones CSS empiezan de nuevo y la pantalla completa termina. La biblioteca nunca llama a `play()` ni a `pause()` por ti.

Dos de las reparaciones también se aplican en navegadores que tienen `moveBefore`: la selección de texto en un editor `contenteditable` con el foco, y las posiciones de desplazamiento en las versiones de Firefox que las reinician, como 153 ESR.

## Cuándo un movimiento no es un simple movimiento {#when-a-move-is-not-a-plain-move}

`moveBefore` solo funciona cuando el contenedor y el nuevo Slot están en el mismo documento. La primera aparición, ocultar y volver tras haberse ocultado siempre usan `appendChild`. No se admite mover a otro documento.

Mover contenido muy grande lleva tiempo con cualquier método, porque el navegador vuelve a calcular su layout. En nuestra prueba con Chromium, unos 10.000 elementos tardaron alrededor de 90 ms.

## Árbol de React y árbol del DOM {#react-tree-and-dom-tree}

El contenido pertenece a dos árboles a la vez:

- **El contexto y los eventos de React** siguen a `Host`. Un Provider que solo envuelve un Slot no llega al contenido.
- **La herencia de CSS y los eventos nativos del DOM** siguen al Slot, que es donde está realmente el contenido.

## Accesibilidad {#accessibility}

- Coloca los Slots de modo que el orden de lectura siga teniendo sentido después de un movimiento.
- Ocultar quita de la página el elemento que tiene el foco. Lleva el foco a un lugar útil, como el botón que ocultó el contenido.
- La biblioteca no añade captura del foco ni roles ARIA.
