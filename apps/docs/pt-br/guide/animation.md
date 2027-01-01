---
title: Animação
description: Anime movimentos e o ocultar com Host animate, ou a página inteira com uma View Transition.
---

# Animação

O Host desliza e redimensiona o conteúdo do Slot antigo até o novo. Funciona com qualquer conteúdo e não precisa de outra biblioteca.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## O que você vê {#what-you-see}

| Situação                             | O que você vê                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| Mover para outro Slot                | Move-se por 450 ms, passando um pouco do ponto, `cubic-bezier(.2,.9,.3,1.08)`   |
| Ocultar ou mostrar de novo           | Fade por metade da duração.                                                     |
| Mover de novo antes de terminar      | Continua de onde o conteúdo está agora                                          |
| Slots de tamanhos diferentes         | Escala por igual até a largura certa, então texto e vídeo não ficam distorcidos |
| O usuário prefere movimento reduzido | Sem animação                                                                    |
| Sair de um pai oculto                | Sem animação                                                                    |

**Durante o fade-out**, o conteúdo permanece na página, mas ignora cliques e o teclado, e perde o foco se o tinha. `slotKey` vira `null` na hora, então o código que pausa um vídeo em `null` não atrasa. Se o próprio Slot selecionado for desmontado, o conteúdo é removido imediatamente.

**Se a altura do conteúdo muda com a largura**, a altura extra é revelada durante o movimento. A altura perdida some no início do movimento.

**O conteúdo é pintado por cima da página enquanto se move**, então os elementos que vêm depois no documento não o cobrem pelo caminho. Para escolher o nível você mesmo, defina `zIndex` no `style` do Host. Se o novo Slot estiver dentro de um elemento com `overflow: hidden` ou com seu próprio contexto de empilhamento (como `position: fixed` ou um `z-index`), o conteúdo permanece dentro desse elemento. Use uma [View Transition](#view-transition) se ele precisar atravessar um limite assim.

**Desempenho.** A biblioteca mede uma vez antes e uma vez depois de um movimento, não a cada quadro. A animação altera apenas `transform`, `opacity` e `clip-path`, então não causa recálculo de layout enquanto roda. Sem `animate`, nada é medido.

## View Transition {#view-transition}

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
