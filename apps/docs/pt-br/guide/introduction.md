---
title: Introdução
description: Use o React Preserve Portal para mover um componente para outro lugar da página sem remontá-lo.
---

# Introdução

O React Preserve Portal **move um componente React para outro lugar da página sem remontá-lo**. Um vídeo continua tocando, um campo mantém o texto e o estado do componente permanece.

## O problema {#the-problem}

Quando um componente muda de pai, o React o desmonta e monta um novo. Você pode levar o estado do React para um store e restaurá-lo, mas parte do estado vive no próprio nó do DOM e se perde com ele:

- os dados que um `<video>` carregou e sua posição de reprodução
- a página dentro de um `<iframe>`
- o contexto WebGL de um `<canvas>`
- o DOM criado por uma biblioteca de mapas ou de edição
- o cursor, a seleção e a posição de rolagem do texto que está sendo editado

Para manter tudo isso, é preciso manter o nó e movê-lo.

## Como funciona {#how-it-works}

Renderize o conteúdo uma vez em um **Host** e coloque **Slots** vazios onde ele pode aparecer. Ao selecionar outro Slot, o mesmo nó do DOM vai para lá.

| Parte                | O que faz                                                                  |
| -------------------- | -------------------------------------------------------------------------- |
| `createPortal()`     | Define o portal e os nomes dos slots. Chame uma vez, fora dos componentes. |
| `Player.Host`        | Guarda o conteúdo. Use um Host por portal.                                 |
| `Player.Slot`        | Marca um lugar onde o conteúdo pode aparecer. Deixe-o vazio.               |
| `Player.usePortal()` | Lê o slot atual e o altera com `setSlotKey()`.                             |

Dois Slots são dois lugares para um mesmo player, não dois players.

## Comparação com o `createPortal` do React {#compared-with-react-s-createportal}

O `createPortal(children, target)` do React DOM também renderiza em outro lugar da página. Mas, se você mudar `target`, o React o trata como um portal diferente e monta o conteúdo de novo.

Esta biblioteca sempre entrega ao React o mesmo contêiner e move esse contêiner entre os Slots. O React não vê mudança alguma, então nada é remontado.

## Quando usar {#when-to-use-it}

- Um vídeo em reprodução encolhe e vira um miniplayer.
- Um iframe, mapa ou canvas WebGL vai para outro painel, e carregá-lo de novo é lento.
- Um editor se move enquanto alguém digita nele.
- Um widget continua vivo entre rotas, mas aparece em lugares diferentes.

Talvez você não precise dela. Se CSS Grid ou Flex resolvem a mudança de layout, ou se você precisa de um modal, popover ou abas, veja [APIs do navegador e alternativas](./web-platform).

## Antes de começar {#before-you-start}

- Você precisa de React e React DOM **18 ou mais recente**. Com TypeScript, use **5 ou mais recente**.
- Mantenha o Host montado enquanto o conteúdo precisar viver. No roteamento, isso significa um layout compartilhado.
- Parte do estado depende do navegador. O Safari recarrega iframes, por exemplo. Veja [o que é preservado](./preservation#what-survives).

Em seguida, crie seu primeiro portal no [início rápido](./quick-start).
