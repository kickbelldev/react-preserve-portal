---
title: SSR e hidratación
description: Entiende el HTML del servidor, los límites de cliente y cuándo se monta el contenido del portal.
---

# SSR e hidratación

El contenido dentro de `Host` solo se renderiza en el navegador, después de la hidratación. En el servidor, `Host` no renderiza nada y cada `Slot` renderiza un elemento vacío.

## Límites de cliente {#client-boundaries}

En Next.js y otros frameworks con React Server Components, pon `createPortal()` y el código que lo usa en un archivo con `'use client'`.

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="Note" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- Deja fuera de Host el texto que necesiten los buscadores.
- Da un tamaño al Slot para que la página no salte cuando aparezca el contenido.

## Datos en el servidor {#data-on-the-server}

El servidor siempre parte del estado inicial: sin Slots y con [`defaultSlot`](../api#default-slot) o `null` como selección. Las peticiones no ven el estado de las demás.

No guardes datos de usuario ni de una petición bajo el ID de un portal, y no llames a `Player.setSlotKey()` en el servidor. Pasa los datos mediante props, como siempre.

## Bibliotecas solo para el navegador {#browser-only-libraries}

Host no renderiza su contenido en el servidor, pero el archivo de ese contenido sí se importa allí. Si una biblioteca de edición o de mapas lee `window` nada más importarse, cárgala con la importación solo para cliente de tu framework, como `next/dynamic` con `ssr: false`.
