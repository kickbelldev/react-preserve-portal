---
title: Início rápido
description: Instale o pacote e mova um editor entre dois destinos em um exemplo completo de React.
---

# Início rápido

Mova um campo de texto e um contador entre dois lugares da página. Você não precisa de arquivo de vídeo, roteador nem de outra biblioteca.

## 1. Instale {#install}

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

Você precisa de um app com React e React DOM 18 ou mais recente. Com TypeScript, use 5 ou mais recente.

## 2. Adicione o exemplo {#add-the-example}

Cole isto em `App.tsx`. No Next.js, adicione `'use client'` no topo. Mantenha `createPortal()` fora do componente; chamá-lo dentro remontaria o conteúdo a cada renderização.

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

## 3. Confira o resultado {#check-the-result}

1. Edite a nota e aumente o contador na área principal.
2. Clique em **Show in mini**. Os dois valores devem acompanhar o conteúdo.
3. Clique em **Hide** e depois em **Show in main**. Os valores ainda devem estar lá.

Há apenas um `Editor`, dentro do Host. Os Slots marcam onde ele pode aparecer e ficam vazios, então coloque títulos e placeholders ao lado deles.

## Bom saber {#good-to-know}

- **Slot inicial.** `defaultSlot: 'main'` mostra o conteúdo desde o início. Sem ele, o conteúdo fica oculto até você chamar `setSlotKey`.
- **Tempo de vida do Host.** Os valores duram enquanto o Host continuar montado.
- **Os Slots podem chegar depois.** Você pode selecionar um slot antes de o Slot ser montado. O conteúdo aparece quando isso acontece.
- **Um ID por portal.** Dê a cada portal seu próprio `id`.
- **Medição ou foco automático.** Se o conteúdo faz uma dessas coisas na primeira renderização, adicione [`mountWhen="connected"`](./lifecycle-safety#mount-after-connecting) ao Host.

Em seguida, crie [um miniplayer](./video-player), conecte-o ao [roteamento](./routing) ou consulte a [API](../api).
