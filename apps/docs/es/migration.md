---
title: Migrar a 1.0
description: Sustituye las APIs eliminadas en 0.7.0, con notas de migración desde versiones anteriores.
---

# Migrar a 1.0

Puedes actualizar directamente a la última versión. Lee desde arriba hasta la versión que usas ahora; cada sección incluye solo lo que tienes que cambiar.

## De 0.7.x a 1.0.0 {#from-0-7-x-to-1-0-0}

No hay que cambiar nada. La API es la misma que en 0.7.0.

## De 0.6.x a 0.7.0 {#from-0-6-x-to-0-7-0}

Se han eliminado las cinco partes de la API que 0.6.2 marcó como obsoletas. Todo lo demás funciona como antes y los requisitos no cambian.

| Eliminado                     | Usa en su lugar                                                                                    |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Tu propio estado, como en la [guía de rutas](./guide/routing)                                      |
| `unregisterTarget(key)`       | La función de limpieza que devuelve [`registerTarget`](./api#register-an-external-dom-destination) |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                     |
| `reset()`                     | `setSlotKey(null)`                                                                                 |

TypeScript señala cada uso que quede. En JavaScript, `<Player.Host node={…} />` ya no muestra nada y no da ningún error, así que busca `node=` en tu código.

## De 0.5.x a 0.6.0 {#from-0-5-x-to-0-6-0}

**Con `animate`, ahora ocultar produce un fundido de salida.** Antes, `setSlotKey(null)` quitaba el contenido al instante. Ahora el contenido permanece conectado hasta que termina el fundido, durante la mitad de la duración configurada. `slotKey` sigue pasando a `null` de inmediato. Si tu código o tus pruebas esperan que el elemento salga del documento enseguida, espera al fundido o no uses `animate`. Sin `animate`, ocultar funciona como antes.

El elemento con el foco puede recibir otro evento `focus` en los navegadores sin `moveBefore`.

## De 0.4.x a 0.5.0 {#from-0-4-x-to-0-5-0}

**Cambia el comportamiento al quitar slots superpuestos.** Cuando varios destinos comparten una clave, gana el registro más reciente. Si se quita ese primero, ahora se restaura el registro más reciente de los que quedan. Si lo que quieres es ocultar el contenido, llama explícitamente a `setSlotKey(null)`.

## De 0.3.x a 0.4.0 {#from-0-3-x-to-0-4-0}

- Mantén vacíos los Slots. Coloca a su lado los `children` y los marcadores de posición HTML; `children` y `dangerouslySetInnerHTML` ahora no superan la comprobación de tipos y lanzan una excepción en tiempo de ejecución.
- Trata `targets` como un `ReadonlyMap`; usa las acciones de registro en lugar de modificar las instantáneas.
- Mantén los destinos en el documento de Host y fuera de su propio contenedor. Los movimientos entre documentos y los cíclicos se rechazan antes de modificar nada.

## Desde 0.2.x {#from-0-2-x}

- Con TypeScript, necesitas la versión **5 o posterior**.
- Si usabas `reset()` para eliminar registros manuales, llama en su lugar a las funciones de limpieza que devuelve `registerTarget()`.
- Host no emite contenido durante el renderizado en el servidor y lo monta después de la hidratación. Consulta la [guía de SSR](./guide/ssr).

Consulta el [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) para ver el historial completo.
