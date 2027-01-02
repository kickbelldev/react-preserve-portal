---
title: Portais e ViewTransition
description: Compare createPortal, ViewTransition do React 19.3 e Preserve Portal. Observe as montagens, o texto, o contador e a reprodução do vídeo.
---

# Portais e ViewTransition

Escreva uma nota em qualquer cartão, aumente os contadores e reproduza os vídeos. Mova os três cartões de A para B. Observe o cartão central e confira quantas vezes ele foi montado.

<PortalPlayground compare />

## O que mudou? {#what-changed}

Os três cartões usam o mesmo componente. O indicador compara o nó DOM do campo de texto antes e depois da mudança. A contagem de montagens começa em um e aumenta a cada nova instância.

Quando o destino de [createPortal](https://react.dev/reference/react-dom/createPortal) muda, o React recria o conteúdo. A nota desaparece, o contador volta a zero e o novo vídeo fica pausado no início.

No centro, [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element) do React 19.3 associa pelo nome o cartão que sai ao que entra. Parece que um único cartão se move, embora uma nova instância seja montada. Se apenas o layout da mesma instância mudar, o estado pode ser preservado.

O Preserve Portal move o mesmo contêiner entre dois Slots com a animação de `Host animate`. O campo e o contador permanecem intactos. [A reprodução depende do navegador](./guide/preservation#what-survives).
