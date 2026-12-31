---
title: SSR e hidratação
description: Entenda o HTML do servidor, os limites de cliente e quando o conteúdo do portal é montado.
---

# SSR e hidratação

O conteúdo dentro do `Host` é renderizado apenas no navegador, depois da hidratação. No servidor, o `Host` não renderiza nada e cada `Slot` renderiza um elemento vazio.

## Limites de cliente {#client-boundaries}

No Next.js e em outros frameworks com React Server Components, coloque `createPortal()` e o código que o usa em um arquivo com `'use client'`.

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

- Mantenha fora do Host o texto de que os buscadores precisam.
- Dê um tamanho ao Slot, para que a página não salte quando o conteúdo aparecer.

## Dados no servidor {#data-on-the-server}

O servidor sempre parte do estado inicial: nenhum Slot, e [`defaultSlot`](../api#default-slot) ou `null` como seleção. Uma requisição não vê o estado de outra.

Não guarde dados de usuário ou de requisição sob o ID de um portal, e não chame `Player.setSlotKey()` no servidor. Passe os dados por props, como sempre.

## Bibliotecas só para o navegador {#browser-only-libraries}

O Host não renderiza seu conteúdo no servidor, mas o arquivo do conteúdo ainda é importado lá. Se uma biblioteca de edição ou de mapas lê `window` assim que é importada, carregue-a com a importação exclusiva de cliente do seu framework, como `next/dynamic` com `ssr: false`.
