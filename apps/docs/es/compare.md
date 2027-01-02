---
title: Comparar con React DOM
description: Mueve el mismo componente con React DOM y Preserve Portal y compara el texto, el estado de React y la reproducción del vídeo.
---

# Comparar con React DOM

Escribe en una tarjeta para editar las dos notas. Suma uno a ambos contadores, reproduce los vídeos y mueve las dos tarjetas de A a B.

<PortalPlayground compare />

## ¿Qué ha cambiado? {#what-changed}

Las dos tarjetas usan el mismo componente. El indicador de cada tarjeta muestra si el campo de texto sigue siendo el mismo nodo DOM.

Cuando cambia el destino, [React DOM](https://react.dev/reference/react-dom/createPortal) vuelve a crear el contenido del portal. La nota se borra, el contador vuelve a cero y el vídeo vuelve al principio.

Preserve Portal mueve el contenedor existente. El texto y el estado de React se conservan. [La reproducción depende del navegador](./guide/preservation#what-survives).
