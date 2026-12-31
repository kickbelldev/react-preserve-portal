---
title: Inicio rápido
description: Instala el paquete y mueve un editor entre dos destinos en un ejemplo completo de React.
---

# Inicio rápido

Mueve un campo de texto y un contador entre dos lugares de la página. No necesitas ningún vídeo, router ni otra biblioteca.

## 1. Instala {#install}

::: code-group

```sh [npm]
npm install @charley-kim/react-preserve-portal
```

```sh [pnpm]
pnpm add @charley-kim/react-preserve-portal
```

```sh [yarn]
yarn add @charley-kim/react-preserve-portal
```

:::

Necesitas una aplicación con React y React DOM 18 o posterior. Con TypeScript, usa la versión 5 o posterior.

## 2. Añade el ejemplo {#add-the-example}

Pega esto en `App.tsx`. En Next.js, añade `'use client'` al principio. Mantén `createPortal()` fuera del componente; si lo llamas dentro, el contenido se volverá a montar en cada renderizado.

```tsx [App.tsx]
import { useState } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'editor',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Editor() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <input aria-label="Note" defaultValue="Edit this before moving" />
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </div>
  )
}

export default function App() {
  const { setSlotKey } = Panel.usePortal()

  return (
    <main>
      <Panel.Host>
        <Editor />
      </Panel.Host>

      <section>
        <h2>Main view</h2>
        <Panel.Slot slotKey="main" style={{ minHeight: 80 }} />
      </section>
      <section>
        <h2>Mini view</h2>
        <Panel.Slot slotKey="mini" style={{ minHeight: 80 }} />
      </section>

      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>
      <button onClick={() => setSlotKey(null)}>Hide</button>
    </main>
  )
}
```

## 3. Comprueba el resultado {#check-the-result}

1. Edita la nota y aumenta el contador en la zona principal.
2. Pulsa **Show in mini**. Ambos valores deberían acompañar al contenido.
3. Pulsa **Hide** y luego **Show in main**. Los valores deberían seguir ahí.

Solo hay un `Editor`, dentro de Host. Los Slots marcan dónde puede aparecer y permanecen vacíos, así que coloca los títulos y los marcadores de posición junto a ellos.

## Conviene saber {#good-to-know}

- **Slot inicial.** `defaultSlot: 'main'` muestra el contenido desde el principio. Sin él, el contenido está oculto hasta que llamas a `setSlotKey`.
- **Vida de Host.** Los valores duran mientras Host siga montado.
- **Los Slots pueden llegar después.** Puedes seleccionar un slot antes de que se monte su Slot. El contenido aparece cuando se monta.
- **Un ID por portal.** Da a cada portal su propio `id`.
- **Mediciones o foco automático.** Si el contenido hace alguna de las dos cosas en su primer renderizado, añade [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) a Host.

A continuación, crea [un minirreproductor](./video-player), conéctalo al [enrutamiento](./routing) o consulta la [API](../api).
