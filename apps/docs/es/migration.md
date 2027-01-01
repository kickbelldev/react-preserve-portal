---
title: Migrar a 0.7
description: Sustituye las APIs eliminadas en 0.7.0, con notas de migración desde versiones anteriores.
---

# Migrar a 0.7

## De 0.6.x a 0.7.0 {#from-0-6-x-to-0-7-0}

Se han eliminado las cinco partes de la API que 0.6.2 marcó como obsoletas. Todo lo demás funciona como antes y los requisitos no cambian.

| Eliminado                     | Usa en su lugar                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Tu propio estado, como en la [guía de rutas](./guide/routing)                                      |
| `unregisterTarget(key)`       | La función de limpieza que devuelve [`registerTarget`](./api#register-an-external-dom-destination) |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                     |
| `reset()`                     | `setSlotKey(null)`                                                                                 |

TypeScript señala cada uso que quede. En JavaScript, `<Player.Host node={…} />` ya no muestra nada y no da ningún error, así que busca `node=` en tu código.

Las secciones siguientes describen cada versión en el momento de su publicación. Cuando mencionen estas cinco, usa la tabla de arriba.

## De 0.6.1 a 0.6.2 {#from-0-6-1-to-0-6-2}

El comportamiento no cambió. Las cinco partes de la API que 0.7.0 elimina se marcaron como obsoletas, y los editores las muestran tachadas. [Consulta qué usar en su lugar](#from-0-6-x-to-0-7-0).

## De 0.5.x a 0.6.0 {#from-0-5-x-to-0-6-0}

Las llamadas existentes siguen funcionando y los requisitos no cambian. Si usas `Host animate`, revisa más abajo el cambio al ocultar.

- [`defaultSlot`](./api#default-slot) sustituye al efecto que llama a `setSlotKey('main')` después de montar. Conserva el efecto si el primer slot depende de props o de la URL.
- [`Host className` y `style`](./api#fill-slot) dan estilo al contenedor que envuelve tu contenido, por ejemplo para llenar la altura de un Slot.
- [`Player.setSlotKey()`](./api#set-slot-key) mueve el contenido desde fuera de los componentes de React. [`Player.useSlotKey()`](./api#use-slot-key) lee la selección sin volver a renderizar por otros cambios.
- El foco, las posiciones de desplazamiento y las selecciones del editor se [restauran después de un movimiento](./guide/preservation#without-movebefore) cuando el navegador los descarta. El elemento con el foco puede recibir otro evento `focus` en los navegadores sin `moveBefore`.

**Con `animate`, ahora ocultar produce un fundido de salida.** Antes, `setSlotKey(null)` y `reset()` quitaban el contenido al instante. Ahora el contenido permanece conectado hasta que termina el fundido, durante la mitad de la duración configurada. `slotKey` sigue pasando a `null` de inmediato. Si tu código o tus pruebas esperan que el elemento salga del documento enseguida, espera al fundido o no uses `animate`. Sin `animate`, ocultar funciona como antes.

## De 0.4.x a 0.5.0 {#from-0-4-x-to-0-5-0}

Las factorías existentes, `Host node`, `mountWhen`, las acciones del hook y `dispose()` siguen siendo compatibles. Los requisitos se mantienen en React/React DOM 18 o posterior y TypeScript 5 o posterior.

- `Host animate` es una animación de movimiento opcional. Está desactivada de forma predeterminada; actívala con `true` o `{ duration, easing }`. Respeta la preferencia de movimiento reducido.
- `Slot ref` expone el elemento del DOM de destino. Usa un tipo de ref que coincida con la etiqueta `as`. Se admiten React 18 y 19.
- El objeto que devuelve `usePortal()` ahora es idéntico hasta que cambia la instantánea del portal.

**Cambia el comportamiento al quitar slots superpuestos.** Cuando varios destinos comparten una clave, gana el registro más reciente. Si se quita ese primero, ahora se restaura el registro más reciente de los que quedan. Si lo que quieres es ocultar el contenido, llama explícitamente a `setSlotKey(null)` o `reset()`. `unregisterTarget(key)` sigue eliminando todos los registros de la clave.

Si `moveBefore` falla durante un movimiento conectado, la biblioteca recurre a `appendChild`. Los nodos del DOM y el estado de React se mantienen, pero no se garantizan el foco, los iframes ni el estado multimedia. Consulta la [referencia de la API](./api) para ver las opciones nuevas y sus valores predeterminados.

## De 0.3.x a 0.4.0 {#from-0-3-x-to-0-4-0}

Las llamadas a la factoría, la prop `node` y las acciones del hook siguen siendo compatibles. Esta versión menor, anterior a la 1.0, restringe varios usos poco seguros:

- Mantén vacíos los Slots. Coloca a su lado los `children` y los marcadores de posición HTML; `children` y `dangerouslySetInnerHTML` ahora no superan la comprobación de tipos y lanzan una excepción en tiempo de ejecución.
- Trata `targets` como un `ReadonlyMap`; usa las acciones de registro en lugar de modificar las instantáneas.
- Mantén los destinos en el documento de Host y fuera de su propio contenedor. Los movimientos entre documentos y los cíclicos se rechazan antes de modificar nada.

El montaje predeterminado sigue siendo inmediato. Elige `mountWhen="connected"` cuando las mediciones iniciales o el foco automático requieran que el contenido esté conectado. Los contenedores de Host ahora sobreviven cuando un Suspense/Activity exterior los oculta, incluida la limpieza final en React 18. Ocultar explícitamente, reset y quitar los Slots siguen desconectando el contenido.

`Player.dispose()` libera de forma opcional un ID sin uso cuando ya no quedan propietarios de React ni registros manuales. Se niega mientras queden propietarios, incluidos los ocultos. Las acciones guardadas lanzan una excepción después de liberarlo; los nuevos montajes usan un store nuevo. Consulta [la guía del ciclo de vida](./guide/lifecycle-safety) y la [referencia de la API](./api).

## Desde 0.2.x {#from-0-2-x}

Las factorías existentes, las claves de slot, `node` y los métodos del hook siguen disponibles. Revisa los siguientes comportamientos y requisitos de tipos.

### Children en JSX {#jsx-children}

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

No proporciones `node` y `children` a la vez. Los literales de los nombres de slot se infieren sin `as const`, y las declaraciones publicadas requieren **TypeScript 5 o posterior**.

### `reset()` conserva los destinos {#reset-keeps-destinations}

Antes, `reset()` también eliminaba los registros de destinos. La versión 0.3.0 **oculta el contenido y borra `returnPath`**, y mantiene registrados los destinos montados. Puedes volver a seleccionar un slot de inmediato.

Si usabas `reset()` para eliminar registros manuales, llama en su lugar a las funciones de limpieza que devuelve `registerTarget()`.

### Limpieza de registros y SSR {#registration-cleanup-and-ssr}

`registerTarget()` ahora devuelve una función de limpieza. El código existente puede ignorar el valor devuelto, pero devolverlo desde un efecto protege los registros más recientes de limpiezas obsoletas.

Host no emite contenido durante el renderizado en el servidor y lo monta después de la hidratación. Consulta la [guía de SSR](./guide/ssr). El contexto y los eventos de React siguen el árbol de React de Host.

### Movimientos y suscripciones {#moves-and-subscriptions}

Los movimientos conectados usan `moveBefore` en los navegadores que lo admiten, con `appendChild` como alternativa. Las suscripciones al store están aisladas por ID de portal, lo que reduce las notificaciones de portales no relacionados.

Consulta el [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) para ver el historial completo.
