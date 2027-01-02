---
title: Comparar com React DOM
description: Mova o mesmo componente com React DOM e Preserve Portal e compare o texto, o estado do React e a reprodução dos vídeos.
---

# Comparar com React DOM

Digite em um cartão para editar as duas notas. Some um aos dois contadores, reproduza os vídeos e mova os dois cartões de A para B.

<PortalPlayground compare />

## O que mudou? {#what-changed}

Os dois cartões usam o mesmo componente. O indicador acima de cada cartão mostra se o campo de texto continua sendo o mesmo nó do DOM.

Quando o destino muda, o [React DOM](https://react.dev/reference/react-dom/createPortal) recria o conteúdo do portal. A nota é apagada, o contador volta a zero e o vídeo volta ao início.

O Preserve Portal move o contêiner existente. O texto e o estado do React são preservados. [A reprodução depende do navegador](./guide/preservation#what-survives).
