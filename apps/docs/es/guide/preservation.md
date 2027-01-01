---
title: Cómo se conserva el estado
description: Descubre qué se conserva al mover en cada navegador, qué ocurre al ocultar y cuánto vive el contenido.
---

# Cómo se conserva el estado

`Host` crea un elemento contenedor y siempre renderiza tu contenido en él. Al seleccionar otro Slot, se mueve el contenedor. React sigue renderizando en el mismo elemento, así que no tiene motivo para volver a montar nada.

## ¿Qué se conserva? {#what-survives}

En un movimiento entre dos Slots que están en la página:

|                                                                       | Chrome y Edge 133+, Firefox 144+ | Safari y versiones anteriores                                 |
| --------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------- |
| Nodos del DOM, estado de React, valores de los campos, canvas y WebGL | Se conservan                     | Se conservan                                                  |
| Foco, posición de desplazamiento, cursor del editor                   | Se conservan                     | [Se restauran](#without-movebefore)                           |
| Reproducción de vídeo                                                 | Se conserva                      | [Se conserva en la mayoría de los casos](#without-movebefore) |
| Contenido de iframes, animaciones CSS                                 | Se conservan                     | Empiezan de cero                                              |
| Pantalla completa                                                     | Se conserva                      | Termina                                                       |
| Texto que aún se está componiendo, como en coreano o japonés          | Puede interrumpirse              | Puede interrumpirse                                           |

Otros cambios conservan menos:

| Qué ocurre                                  | Nodos del DOM, estado de React, canvas | Foco, reproducción, iframes |
| ------------------------------------------- | -------------------------------------- | --------------------------- |
| Ocultas el contenido con `setSlotKey(null)` | Se conservan                           | Pueden perderse             |
| El Slot seleccionado se quita de la página  | Se conservan                           | Pueden perderse             |
| `Host` se desmonta o cambia su `key`        | Se pierden                             | Se pierden                  |

**En qué puedes confiar.** «Se conservan» y «Se restauran» son promesas: las comprobamos con pruebas automáticas en navegadores reales y, si dejan de cumplirse, lo tratamos como un error. «En la mayoría de los casos» y «puede» no son promesas, así que tenlo en cuenta en tu aplicación.

**Una excepción en Firefox.** Las animaciones CSS empiezan de cero si el contenido incluye a la vez un `<iframe>` y el `<style>` que define sus `@keyframes`. En Firefox ocurre también solo con `moveBefore`. Deja ese `<style>` fuera de `Host`.

**Texto en composición.** Si puedes, mueve el contenido después del evento `compositionend`. Un movimiento a mitad puede partir la sílaba, y los navegadores no siempre avisan al editor de que la composición terminó. En nuestra prueba con Chromium, Quill no detectó lo que se escribió después hasta que terminó otra composición.

::: warning Ocultar no es pausar
El contenido oculto sigue montado. Sus efectos, temporizadores y suscripciones siguen activos. Para detener un vídeo, llama tú mismo a `pause()`.
:::

### Navegadores sin `moveBefore` {#without-movebefore}

Los navegadores más recientes tienen `moveBefore`, que mueve un elemento sin reiniciarlo. La biblioteca lo usa siempre que puede. Safari no lo admite a fecha de diciembre de 2026, así que allí la biblioteca vuelve a insertar el contenedor con `appendChild` y luego repara lo que el navegador haya descartado. Esto es nuevo en 0.6.0.

- **El foco** vuelve al elemento que lo tenía. Ese elemento recibe otro evento `focus`.
- **Las posiciones de desplazamiento** dentro del contenido vuelven sin animación, excepto dentro de un Shadow DOM.
- **El vídeo** sigue reproduciéndose en la mayoría de los casos. La biblioteca recalcula el layout del contenido justo después del movimiento, porque de lo contrario Safari puede reconstruir la salida de vídeo y hacer que el sonido salte o se detenga alrededor de un segundo. Se ha probado en Safari para macOS y en el simulador de iOS 27.3, no en un iPhone físico.

Los iframes se recargan, las animaciones CSS empiezan de nuevo y la pantalla completa termina. La biblioteca nunca llama a `play()` ni a `pause()` por ti.

Dos de las reparaciones también se aplican en navegadores que tienen `moveBefore`: la selección de texto en un editor `contenteditable` con el foco, y las posiciones de desplazamiento en las versiones de Firefox que las reinician, como 153 ESR.

## Cuándo un movimiento no es un simple movimiento {#when-a-move-is-not-a-plain-move}

`moveBefore` solo funciona cuando el contenedor y el nuevo Slot están en el mismo documento. La primera aparición, ocultar y volver tras haberse ocultado siempre usan `appendChild`. No se admite mover a otro documento.

Mover contenido muy grande lleva tiempo con cualquier método, porque el navegador vuelve a calcular su layout. En nuestra prueba con Chromium, unos 10.000 elementos tardaron alrededor de 90 ms.

## Primer renderizado {#first-render}

De forma predeterminada, el contenido puede montarse antes de que su contenedor esté en la página. En ese caso, un tamaño medido en el primer efecto puede ser cero y `autoFocus` puede fallar. Usa `mountWhen="connected"` para esperar a que el contenedor esté en la página. Consulta [ciclo de vida y propiedad](./lifecycle-safety#mount-after-connecting).

## Árbol de React y árbol del DOM {#react-tree-and-dom-tree}

El contenido pertenece a dos árboles a la vez:

- **El contexto y los eventos de React** siguen a `Host`. Un Provider que solo envuelve un Slot no llega al contenido.
- **La herencia de CSS y los eventos nativos del DOM** siguen al Slot, que es donde está realmente el contenido.

Si el Slot pertenece a otra raíz de React, también pueden ejecutarse los manejadores de eventos de esa raíz. No se garantizan la selección de texto ni la entrada con IME dentro de un Shadow DOM.

## Hosts e IDs {#hosts-and-ids}

- Usa un Host por portal. Si hay varios, cada uno renderiza su propio contenido pero comparten un único slot seleccionado, y las compilaciones de desarrollo lo advierten.
- Usa IDs fijos. El estado se guarda por ID hasta que se cierra la página, así que no crees un ID nuevo en cada renderizado ni para cada elemento de una lista. Si no tienes más remedio, libéralo con [`dispose()`](./lifecycle-safety#dispose).
- No cambies la etiqueta `as` de Host mientras esté montado. Para cambiarla, da a Host una `key` nueva, lo que reinicia el contenido.

## Accesibilidad {#accessibility}

- Coloca los Slots de modo que el orden de lectura siga teniendo sentido después de un movimiento.
- Ocultar quita de la página el elemento que tiene el foco. Lleva el foco a un lugar útil, como el botón que ocultó el contenido.
- La biblioteca no añade captura del foco ni roles ARIA.
