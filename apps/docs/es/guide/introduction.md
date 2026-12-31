---
title: Introducción
description: Usa React Preserve Portal para mover un componente a otro lugar de la página sin volver a montarlo.
---

# Introducción

React Preserve Portal **mueve un componente de React a otro lugar de la página sin volver a montarlo**. Un vídeo sigue reproduciéndose, un campo conserva su texto y el estado del componente se mantiene.

## El problema {#the-problem}

Cuando un componente cambia de padre, React lo desmonta y monta uno nuevo. Puedes llevar el estado de React a un store y restaurarlo, pero parte del estado vive en el propio nodo del DOM y se pierde con él:

- los datos que un `<video>` ha cargado y su posición de reproducción
- la página dentro de un `<iframe>`
- el contexto WebGL de un `<canvas>`
- el DOM creado por una biblioteca de mapas o de edición
- el cursor, la selección y la posición de desplazamiento del texto que se está editando

La forma de conservar todo esto es conservar el nodo y moverlo.

## Cómo funciona {#how-it-works}

Renderiza el contenido una vez en un **Host** y pon **Slots** vacíos donde pueda aparecer. Al seleccionar otro Slot, el mismo nodo del DOM se mueve allí.

| Parte                | Qué hace                                                                                |
| -------------------- | --------------------------------------------------------------------------------------- |
| `createPortal()`     | Define el portal y los nombres de sus slots. Llámalo una vez, fuera de los componentes. |
| `Player.Host`        | Contiene el contenido. Usa un Host por portal.                                          |
| `Player.Slot`        | Marca un lugar donde puede aparecer el contenido. Déjalo vacío.                         |
| `Player.usePortal()` | Lee el slot actual y lo cambia con `setSlotKey()`.                                      |

Dos Slots son dos lugares para un mismo reproductor, no dos reproductores.

## Comparación con `createPortal` de React {#compared-with-react-s-createportal}

`createPortal(children, target)` de React DOM también renderiza en otro lugar de la página. Pero si cambias `target`, React lo trata como un portal distinto y vuelve a montar el contenido.

Esta biblioteca siempre le da a React el mismo contenedor y mueve ese contenedor entre Slots. React no percibe ningún cambio, así que nada se vuelve a montar.

## Cuándo usarlo {#when-to-use-it}

- Un vídeo en reproducción se reduce a un minirreproductor.
- Un iframe, un mapa o un canvas WebGL pasa a otro panel, y volver a cargarlo es lento.
- Un editor se mueve mientras alguien escribe en él.
- Un widget sigue vivo entre rutas, pero aparece en lugares distintos.

Puede que no lo necesites. Si CSS Grid o Flex pueden cambiar la disposición, o si necesitas un modal, un popover o pestañas, consulta [APIs del navegador y alternativas](./web-platform).

## Antes de empezar {#before-you-start}

- Necesitas React y React DOM **18 o posterior**. Con TypeScript, usa la versión **5 o posterior**.
- Mantén Host montado mientras el contenido deba seguir vivo. En el enrutamiento, eso significa un layout compartido.
- Parte del estado del navegador depende de cada navegador. Safari recarga los iframes, por ejemplo. Consulta [qué se conserva](./preservation#what-survives).

A continuación, crea tu primer portal en el [inicio rápido](./quick-start).
