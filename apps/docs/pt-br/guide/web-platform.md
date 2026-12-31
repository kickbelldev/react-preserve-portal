---
title: APIs do navegador e alternativas
description: Escolha CSS, portais do React, moveBefore, View Transition ou Activity conforme o comportamento de que você precisa.
---

# APIs do navegador e alternativas

Esta biblioteca resolve um único problema: mover um componente vivo para outro pai. Se você só precisa mudar a aparência das coisas ou onde elas aparecem, talvez o navegador ou o React já tenham o que você precisa.

## Escolha pela tarefa {#choose-by-task}

| Tarefa                                                | Comece por                                              |
| ----------------------------------------------------- | ------------------------------------------------------- |
| Mudar posição ou ordem em um layout responsivo        | CSS Grid / Flex; veja se mover o DOM é mesmo necessário |
| Mostrar um menu ou popover acima de outros elementos  | Popover API nativa e posicionamento com CSS             |
| Abrir um modal com gerenciamento de foco              | `<dialog>` e `showModal()`                              |
| Ocultar e restaurar abas no mesmo lugar               | `Activity` no React 19.2 ou mais recente                |
| Renderizar conteúdo em outro local fixo do DOM        | `createPortal` do React DOM                             |
| Mover o mesmo componente e o mesmo DOM entre destinos | React Preserve Portal                                   |

Se você mudar a ordem com CSS, confira se a ordem para teclado e leitor de tela ainda faz sentido.

## Como a biblioteca usa `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore` é um método do navegador que move um elemento sem reiniciá-lo. A biblioteca o usa por você quando os dois Slots estão na página, e recorre a `appendChild` nos outros casos. Você pode verificar o suporte assim:

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

Veja a [compatibilidade dos navegadores no MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility) e [o que sobrevive a um movimento](./preservation#what-survives) com e sem ele.

## Anime um movimento {#animate-a-move}

Na maioria dos casos, use [`<Host animate>`](../api#animate). Funciona em todos os navegadores.

Use a View Transition do navegador quando outras partes da página devem ser animadas junto com o movimento. Chame isto em um manipulador de clique com o `setSlotKey` de `Player.usePortal()`:

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` faz o React atualizar antes de o navegador tirar seu snapshot. Movimentos comuns não precisam disso. Em navegadores sem View Transition, ou com movimento reduzido, o conteúdo se move sem animação. Você pode experimentar na [demo](../playground).

## Combinando com Activity {#combining-with-activity}

`Activity` (React 19.2) oculta o conteúdo no próprio lugar. Mantém o estado e o DOM e limpa os efeitos. Não move o conteúdo para outro pai.

Ocultar com `setSlotKey(null)` é diferente: tira o conteúdo da página, mas mantém seus efeitos rodando. Se você usar os dois, veja [Suspense e Activity](./lifecycle-safety#suspense-and-activity).

## Referências {#references}

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
