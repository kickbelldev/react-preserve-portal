---
title: Portales y ViewTransition
description: Compara createPortal, ViewTransition de React 19.3 y Preserve Portal. Observa los montajes, el texto, el contador y el vídeo.
---

# Portales y ViewTransition

Escribe una nota en cualquier tarjeta, incrementa los contadores y reproduce los vídeos. Mueve las tres tarjetas de A a B. Observa la del centro y comprueba cuántas veces se ha montado.

<PortalPlayground compare />

## ¿Qué ha cambiado? {#what-changed}

Las tres tarjetas usan el mismo componente. El indicador compara el nodo DOM del campo de texto antes y después de cada movimiento. Los montajes empiezan en uno y aumentan con cada instancia nueva.

Al cambiar el destino de [createPortal](https://react.dev/reference/react-dom/createPortal), React vuelve a crear el contenido. Se borra la nota, el contador vuelve a cero y el vídeo nuevo queda en pausa al principio.

En el centro, [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element) de React 19.3 enlaza la tarjeta que sale con la que entra mediante un nombre común. Parece que se mueve una sola tarjeta, aunque se monta una instancia nueva. Si solo cambia el diseño de la misma instancia, puede conservar su estado.

Preserve Portal mueve el mismo contenedor entre dos Slots con la animación de `Host animate`. Se conservan el campo y el contador. [La reproducción depende del navegador](./guide/preservation#what-survives).
