---
title: APIs do navegador e alternativas
description: Use CSS, um portal do React, um popover, um dialog ou Activity quando não precisar mover um componente vivo.
---

# APIs do navegador e alternativas

Esta biblioteca resolve um único problema: mover um componente vivo para outro pai. Se você só precisa mudar a aparência das coisas ou onde elas aparecem, talvez o navegador ou o React já tenham o que você precisa.

## Escolha pela tarefa {#choose-by-task}

| Tarefa                                                | Comece por                                                                                                  |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Mudar posição ou ordem em um layout responsivo        | CSS Grid / Flex; veja se mover o DOM é mesmo necessário                                                     |
| Mostrar um menu ou popover acima de outros elementos  | [Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) nativa e posicionamento com CSS |
| Abrir um modal com gerenciamento de foco              | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) e `showModal()`   |
| Ocultar e restaurar abas no mesmo lugar               | [`Activity`](https://react.dev/reference/react/Activity) no React 19.2 ou mais recente                      |
| Renderizar conteúdo em outro local fixo do DOM        | [`createPortal`](https://react.dev/reference/react-dom/createPortal) do React DOM                           |
| Mover o mesmo componente e o mesmo DOM entre destinos | React Preserve Portal                                                                                       |

Se você mudar a ordem com CSS, confira se a ordem para teclado e leitor de tela ainda faz sentido.
