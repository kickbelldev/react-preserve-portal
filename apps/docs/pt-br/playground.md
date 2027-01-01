---
title: Demo interativa
description: Mova uma nota, um contador e um vídeo para ver qual estado é preservado e o que acontece ao ocultá-los.
---

# Demo interativa

Edite a nota, clique no contador e escolha **Para o mini**. É o mesmo cartão que se move, e nada dentro dele é reiniciado.

<PortalPlayground />

## O que experimentar {#what-to-try}

- **Mova o cartão.** A nota, o contador e o número de movimentos permanecem. A nota é um input comum, e os outros dois são estado do React.
- **Oculte e depois mova para o principal.** Tudo volta. Ocultar só tira o cartão da página; não apaga o que há dentro.
- **Reproduza o vídeo e mova.** Ele continua tocando. Ao ocultar o cartão, é esta demo que pausa o vídeo, então aperte Reproduzir para continuar.

## O rótulo no topo {#the-label-at-the-top}

Ele informa se o seu navegador oferece `moveBefore`, que preserva o máximo durante um movimento. Sem ele, os iframes são recarregados. Veja [o que é preservado](./guide/preservation#what-survives) em cada navegador.

## Os controles de animação {#the-animation-switches}

- **Animação de movimento (FLIP)** é o [`<Host animate>`](./guide/animation) da própria biblioteca. Funciona em todos os navegadores.
- **View Transition** é o efeito do próprio navegador, disponível apenas onde ele oferece suporte.

Só é possível ativar um por vez. Nenhum deles é necessário para manter o estado. Se o seu sistema pede movimento reduzido, a animação e a reprodução automática ficam desligadas, e um vídeo em reprodução é pausado.

## Use no seu app {#use-it-in-your-app}

Comece pelo [início rápido](./guide/quick-start) ou siga o [guia de vídeo](./guide/video-player) para criar um miniplayer. O código desta página está em [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx).
