---
title: Demo interactiva
description: Mueve una nota, un contador y un vídeo para ver qué estado se conserva y qué ocurre al ocultarlos.
---

# Demo interactiva

Edita la nota, pulsa el contador y elige **A mini**. Se mueve la misma tarjeta y nada de lo que contiene se reinicia.

<PortalPlayground />

## Qué probar {#what-to-try}

- **Muévela.** La nota, el contador y el número de movimientos se mantienen. La nota es un input normal y los otros dos son estado de React.
- **Ocúltala y luego muévela a la vista principal.** Todo vuelve. `reset()` también se limita a ocultar la tarjeta; no borra su contenido.
- **Reproduce el vídeo y muévelo.** Sigue reproduciéndose. Al ocultar la tarjeta, es esta demo la que pausa el vídeo, así que pulsa Reproducir para continuar.

## La etiqueta de arriba {#the-label-at-the-top}

Indica si tu navegador admite `moveBefore`, que es lo que más conserva durante un movimiento. Sin él, los iframes se recargan. Consulta [qué se conserva](./guide/preservation#what-survives) en cada navegador.

## Los interruptores de animación {#the-animation-switches}

- **Animación de movimiento (FLIP)** es el [`<Host animate>`](./api#animate) de la propia biblioteca. Funciona en todos los navegadores.
- **View Transition** es el efecto del navegador, y solo está disponible donde el navegador lo admite.

Solo puedes activar uno a la vez. Ninguno es necesario para conservar el estado. Si tu sistema pide reducir el movimiento, la animación y la reproducción automática se desactivan, y un vídeo en reproducción se pausa.

## Úsalo en tu aplicación {#use-it-in-your-app}

Empieza por el [inicio rápido](./guide/quick-start), o sigue la [guía de vídeo](./guide/video-player) para crear un minirreproductor. El código de esta página está en [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx).
