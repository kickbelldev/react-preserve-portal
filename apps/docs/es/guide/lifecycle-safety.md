---
title: Ciclo de vida y propiedad
description: Reglas para las primeras mediciones, Suspense y Activity, los destinos manuales y la liberación de IDs de portales.
---

# Ciclo de vida y propiedad

No necesitas esta página para los movimientos normales. Léela si mides el contenido en su primer renderizado, usas Suspense o Activity, registras tus propios elementos del DOM o creas IDs de portales de forma dinámica.

Una sola regla explica casi todo: React es dueño de lo que hay **dentro** del contenedor de Host, y la biblioteca es dueña de **dónde** está el contenedor.

## Mantén vacíos los Slots {#keep-slots-empty}

Un Slot no acepta `children` ni `dangerouslySetInnerHTML`; ambos son errores de tipo y lanzan una excepción en tiempo de ejecución. React sobrescribiría el contenido del portal al actualizarlos. Coloca los indicadores de carga y los marcadores de posición junto al Slot. El código ajeno a React tampoco debe cambiar el `textContent` ni el `innerHTML` de un Slot.

## Espera a que el contenido esté en la página {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

De forma predeterminada (`"immediate"`), el contenido puede montarse antes de que su contenedor esté en la página. Con `"connected"`, el primer montaje espera, así que funcionan las mediciones en un layout effect y `autoFocus`. Solo afecta al primer montaje. Los movimientos posteriores y ocultar nunca vuelven a montar el contenido.

- El contenido que está en la página puede medir cero de todos modos, por ejemplo dentro de un padre oculto. Usa `ResizeObserver` para los cambios de tamaño posteriores.
- Añade tus propios elementos de destino a la página antes de registrarlos. La biblioteca solo observa el documento hasta la primera conexión, y no observa el interior de un Shadow DOM.

## Suspense y Activity {#suspense-and-activity}

Lo que ocurre depende de qué parte está dentro del límite oculto:

| Dentro del límite       | Resultado                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------- |
| Host, con el Slot fuera | El contenedor permanece en su Slot. React oculta el contenido y limpia sus efectos. |
| El Slot seleccionado    | El Slot puede anular su registro, lo que quita el contenido de la página.           |

`setSlotKey(null)` y `reset()` también quitan el contenido de la página. Si un iframe no debe recargarse, mantén su Slot montado y registrado.

`Activity` requiere React 19.2 o posterior. Con React 19.0 o 19.1, usa la versión 0.4.1 o posterior de esta biblioteca, que corrige la eliminación de un Host oculto.

## Registrar tus propios elementos {#registering-your-own-elements}

Cada registro es independiente, incluso para el mismo elemento y la misma clave. La función de limpieza solo elimina su propio registro, así que una limpieza antigua nunca elimina uno más reciente. `targets` es una instantánea de solo lectura, y solo cambia cuando cambia un elemento de destino.

## Liberar un ID {#dispose}

El estado se guarda por ID hasta que se cierra la página. Si tu aplicación crea IDs de forma dinámica, libera los que ya no necesites:

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- `dispose()` devuelve `true` cuando el estado ha desaparecido, también si no había ninguno.
- Devuelve `false` y no hace nada mientras quede un Host, Slot, hook, suscriptor o registro manual, aunque esté oculto por Activity.
- No lo llames durante el renderizado ni mientras se montan componentes con el mismo ID.
- Las acciones que hayas guardado de `usePortal()` lanzan una excepción después. Las funciones de limpieza antiguas no hacen nada. Al volver a montar el portal se parte de un estado nuevo.

Para ocultar un portal que sigue en uso, llama a `reset()`.

## Qué no se admite {#what-is-not-supported}

- **Otros documentos.** El destino debe estar en el mismo documento que Host, así que las ventanas de Document Picture-in-Picture y los documentos de un iframe no funcionan. Los detectores de eventos de React no se moverían con el contenido.
- **Su propio contenido.** El destino no puede ser el contenedor del portal ni nada que esté dentro de él.
- **Eventos aislados entre raíces de React.** Si un Slot pertenece a otra raíz, también pueden ejecutarse los manejadores de eventos de esa raíz.
- **Entrada de texto en Shadow DOM.** Allí no se garantizan la selección ni la entrada con IME.

Los dos primeros casos se comprueban antes de mover nada y lanzan un error.
