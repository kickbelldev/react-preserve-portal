---
title: Solución de problemas
description: Soluciona contenido que no aparece, estado que se reinicia, foco perdido e iframes que se recargan.
---

# Solución de problemas

## No aparece nada {#nothing-appears}

Comprueba lo siguiente, en este orden:

1. **¿Hay un slot seleccionado?** Sin [`defaultSlot`](../api#default-slot), el contenido permanece oculto hasta que llamas a `setSlotKey('main')`.
2. **¿Hay un Slot montado con esa clave?** Puedes seleccionar un slot antes de que exista, pero el contenido solo aparece cuando existe.
3. **¿El Slot es visible?** Busca `display: none` o un tamaño cero en el Slot y en sus padres.

Esto te dice cuál de los casos es:

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

No arrastres el contenedor del portal en las herramientas de desarrollo. La biblioteca no se entera, y su estado deja de coincidir con la página.

## El estado se reinicia al mover el contenido {#state-resets-when-the-content-moves}

Algo está volviendo a montar el contenido. Causas habituales:

- Se llama a `createPortal()` dentro de un componente. Sácalo fuera.
- Host se renderiza de forma condicional, o cambia su `key`.
- Cambia el tipo de componente o la `key` del propio contenido.
- El router sustituye el layout que contiene Host.

En desarrollo, Strict Mode ejecuta los efectos una vez más. Eso no es volver a montar. Para asegurarte, comprueba si un input no controlado conserva su texto.

## Un iframe se recarga o se pierde el foco {#an-iframe-reloads-or-focus-is-lost}

Los iframes solo conservan su página si se cumple todo esto:

- el navegador admite `moveBefore` (Safari no)
- ambos Slots están en la página en el momento del movimiento
- el contenido no se oculta entre medias

Así que mantén montados ambos Slots y no quites antes el antiguo. Desde 0.6.0, el foco [también se restaura en Safari](./preservation#without-movebefore), pero los iframes siguen recargándose allí.

## Un vídeo o un temporizador sigue activo mientras está oculto {#a-video-or-timer-keeps-running-while-hidden}

Ocultar no desmonta el contenido. Detén tú mismo el trabajo cuando `slotKey` pase a ser `null`. La [guía de vídeo](./video-player) tiene un ejemplo completo.

También puede haber un slot seleccionado cuyo Slot no sea visible, así que `slotKey !== null` no significa que se vea el contenido.

## Volver a mostrar el contenido después de ocultarlo {#showing-content-again-after-reset}

Llama a `setSlotKey('main')`. Los Slots siguen registrados después de `setSlotKey(null)`.

`setSlotKey(null)` no borra el estado interno del contenido. Para hacerlo, añade al contenido una acción de reinicio o cambia su `key`.

## El contenido aparece en el Slot equivocado {#content-appears-in-the-wrong-slot}

Comprueba si dos Slots montados usan el mismo ID de portal y la misma clave. Gana el último registrado. Cuando se desmonta, el contenido vuelve al anterior. Las compilaciones de desarrollo advierten de las claves no declaradas y de que haya varios Hosts con un mismo ID.

Si registras los elementos tú mismo, usa [la función de limpieza que devuelve `registerTarget`](../api#register-an-external-dom-destination) y nunca modifiques directamente el mapa `targets`.

## Los controles no coinciden con el estado del vídeo {#playback-controls-disagree-with-the-video}

- Toma el estado de los eventos `play`, `pause` y `ended` del vídeo. No inviertas un booleano al hacer clic.
- Gestiona la promesa que devuelve `play()`. Las reglas de reproducción automática, una fuente nueva o un error de red pueden rechazarla.
- Pausa antes de cerrar el reproductor. El navegador puede pausar por su cuenta un vídeo oculto.
- Ignora el resultado de una llamada antigua a `play()` cuando cambie la fuente.

La [guía de vídeo](./video-player) evita casi todo esto usando los controles del navegador.

## Errores de tipos de CommonJS con NodeNext {#commonjs-type-errors-with-nodenext}

Actualiza a 0.4.1 o posterior. La versión 0.4.0 incluía un formato de declaración incorrecto para `require`. Consulta las [notas de migración](../migration).

## Informar de un error {#report-a-bug}

Abre una [issue en GitHub](https://github.com/kickbelldev/react-preserve-portal/issues) con:

- las versiones de la biblioteca, de React y del navegador
- código que reproduzca el problema
- qué Host y qué Slots están montados antes y después del movimiento

No incluyas datos privados ni credenciales.
