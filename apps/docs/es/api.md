---
title: Referencia de la API
description: Tipos, valores predeterminados y comportamiento de createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey y dispose.
---

# Referencia de la API

Si acabas de llegar, empieza por el [inicio rápido](./guide/quick-start).

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| Opción        | Tipo                                  | Significado                                                                                                                         |
| ------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                              | Clave para compartir el estado dentro de una instancia cargada de la biblioteca. Usa un ID distinto para cada portal independiente. |
| `slots`       | `readonly string[]`                   | Claves de slot permitidas. TypeScript 5+ infiere los literales automáticamente.                                                     |
| `defaultSlot` | Una clave de slot declarada / ninguna | Slot seleccionado al principio. Sin él, el contenido empieza oculto.                                                                |

Llámalo una vez, fuera de los componentes. Llamarlo durante el renderizado crea nuevos tipos de componente y vuelve a montar el contenido. TypeScript comprueba los nombres de los slots; los valores de JavaScript sin tipos no se comprueban.

### Empezar en un slot {#default-slot}

Muestra el contenido desde el principio, sin llamar a `setSlotKey`.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- Se aplica una sola vez, cuando se crea el estado del portal. Volver a montar Host mantiene el slot actual.
- Si llamas a `setSlotKey` antes de montar, se usa ese slot.
- El servidor empieza con el mismo slot, así que la hidratación coincide.
- Con `animate`, esta primera aparición no tiene fundido de entrada.
- Si varias llamadas a `createPortal` comparten un ID, dales el mismo `defaultSlot`.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | Tipo / valor predeterminado                  | Significado                                                                                                                              |
| ----------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | Contenido que se conserva.                                                                                                               |
| `as`        | Etiqueta HTML / `'div'`                      | Etiqueta del contenedor. No la cambies mientras esté montado. Para cambiarla, dale a Host una `key` nueva, lo que reinicia el contenido. |
| `className` | `string`                                     | Clase del contenedor que envuelve el contenido.                                                                                          |
| `style`     | `CSSProperties`                              | Estilo en línea de ese contenedor.                                                                                                       |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Monta el contenido de inmediato o espera a la primera conexión con el documento.                                                         |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Anima desde la posición antigua hasta la nueva al cambiar de slot. Consulta [más abajo](#animate).                                       |

`mountWhen="connected"` ayuda cuando el contenido se mide a sí mismo o usa `autoFocus` en su primer renderizado. [Detalles](./guide/lifecycle-safety#mount-after-connecting).

Host no acepta otros atributos HTML ni una ref. Pon los eventos y los atributos ARIA en tu contenido o en el Slot. En el servidor, Host no renderiza nada.

### Llenar un slot {#fill-slot}

El contenedor de Host está entre el Slot y tu contenido. El contenido con `height: 100%` necesita que ese contenedor también tenga altura:

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` funciona como en cualquier elemento de React. Cambiarlo no vuelve a montar el contenido.

Con `animate`, no definas aquí `transform`, `opacity` ni `clip-path`, porque la animación los usa. Defínelos en tu contenido.

### Animación de movimiento {#animate}

Anima los movimientos entre Slots y desvanece el contenido al ocultarlo. `true` usa 450 ms y `cubic-bezier(.2,.9,.3,1.08)`. Consulta [Animación](./guide/animation) para ver qué ocurre en cada caso.

```tsx
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| Prop           | Tipo / valor predeterminado     | Significado                                                     |
| -------------- | ------------------------------- | --------------------------------------------------------------- |
| `slotKey`      | Una clave de slot declarada     | Identifica este destino.                                        |
| `as`           | Etiqueta HTML / `'div'`         | Etiqueta del destino. Usa un elemento que pueda contener hijos. |
| `ref`          | `Ref` para la etiqueta          | Recibe el elemento de destino, por ejemplo para medirlo.        |
| Atributos HTML | `HTMLAttributes` de la etiqueta | `className`, `id`, eventos, ARIA, atributos data y más.         |

Un Slot debe permanecer vacío. `children` y `dangerouslySetInnerHTML` son errores de tipo y lanzan una excepción en tiempo de ejecución. Coloca los marcadores de posición junto a él. El código ajeno a React tampoco debe cambiar el `textContent` ni el `innerHTML` de un Slot.

Para usar un elemento que React no renderiza, [regístralo tú mismo](#register-an-external-dom-destination).

**Cuando dos Slots comparten una clave**, gana el último registrado. Cuando se desmonta, el contenido vuelve al anterior, así que los Slots que se superponen durante una animación de salida no pierden el contenido.

**Advertencias de desarrollo.** Las compilaciones de desarrollo advierten una vez sobre:

- más de un Host para un ID; cada uno renderiza su propio contenido, pero comparten el slot seleccionado
- una clave de slot que no se ha declarado
- un mismo ID creado con `slots` distintos
- un Host cuyo `as` cambia después de montarse

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| Miembro                        | Tipo                                | Comportamiento                                                                    |
| ------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------- |
| `slotKey`                      | Clave de slot o `null`              | Selección actual; al principio, `defaultSlot` o `null`.                           |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Selecciona un destino, u oculta con `null`.                                       |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Instantánea de los destinos registrados. No la modifiques.                        |
| `registerTarget(key, element)` | Devuelve `() => void`               | Registra un destino manual y devuelve una limpieza que solo elimina ese registro. |

**¿Está el contenido en la página?** `slotKey` solo dice qué está seleccionado. El Slot puede faltar o estar oculto. Usa `slotKey !== null && targets.has(slotKey)` para comprobar que el Slot seleccionado está montado.

**Dependencias de efectos.** Las funciones nunca cambian, y el objeto devuelto solo cambia cuando cambia el estado. Puedes usar cualquiera de los dos como dependencia.

**Nuevos renderizados.** El hook se actualiza con cualquier cambio de este portal, incluido el registro de un Slot. Para seguir solo la selección, usa [`useSlotKey()`](#use-slot-key).

### Registrar un destino externo del DOM {#register-an-external-dom-destination}

Úsalo cuando el destino sea un elemento que React no renderiza. Para todo lo demás, usa `Slot`.

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

Devuelve la función de limpieza desde tu efecto. Solo elimina su propio registro.

El elemento debe estar en el mismo documento que Host y fuera del contenedor del propio portal. De lo contrario, el movimiento lanza un error antes de que cambie nada.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

Devuelve el slot seleccionado y solo provoca un nuevo renderizado cuando este cambia.

Úsalo en lugar de `usePortal()` cuando un componente solo necesita saber qué slot está seleccionado. Esto importa en listas donde cada fila monta un Slot, porque `usePortal()` se vuelve a renderizar por cada uno. Para mover también el contenido, combínalo con [`setSlotKey`](#set-slot-key).

## `setSlotKey(key)` {#set-slot-key}

Mueve el contenido desde cualquier parte, como un callback del router o un atajo de teclado.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Puedes llamarlo antes de que se monte Host o un Slot.
- Llámalo desde eventos o efectos, no durante el renderizado.
- No lo llames en el servidor, donde las peticiones comparten el mismo estado.
- Sigue funcionando después de `dispose()`. La acción de `usePortal()` no.

## `dispose(): boolean`

Libera el estado de un ID que ya no usas, en aplicaciones que crean portales de forma dinámica. Mover, ocultar y cambiar de ruta no lo necesitan.

Devuelve `true` cuando el estado ha desaparecido y `false` mientras algo siga usándolo. Consulta las reglas en [liberar un ID](./guide/lifecycle-safety#dispose).

## Tipos públicos {#public-types}

Importa `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn` y `TypedPortal` con `import type` desde la raíz del paquete. Las rutas internas del store y de los componentes no son API pública.
