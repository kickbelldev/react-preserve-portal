---
title: APIs del navegador y alternativas
description: Usa CSS, un portal de React, un popover, un dialog o Activity cuando no necesites mover un componente vivo.
---

# APIs del navegador y alternativas

Esta biblioteca resuelve un solo problema: mover un componente vivo a otro padre. Si solo necesitas cambiar el aspecto de las cosas o dónde aparecen, puede que el navegador o React ya tengan lo que buscas.

## Elige según la tarea {#choose-by-task}

| Tarea                                                   | Empieza por                                                                                                        |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Cambiar la posición o el orden en un diseño adaptable   | CSS Grid / Flex; comprueba si de verdad hace falta mover el DOM                                                    |
| Mostrar un menú o popover por encima de otros elementos | La [API Popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) nativa y el posicionamiento con CSS |
| Abrir un modal con gestión del foco                     | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) y `showModal()`          |
| Ocultar y restaurar pestañas en el mismo lugar          | [`Activity`](https://react.dev/reference/react/Activity) en React 19.2 o posterior                                 |
| Renderizar contenido en otro lugar fijo del DOM         | [`createPortal`](https://react.dev/reference/react-dom/createPortal) de React DOM                                  |
| Mover el mismo componente y su DOM entre destinos       | React Preserve Portal                                                                                              |

Si cambias el orden con CSS, comprueba que el orden del teclado y del lector de pantalla siga teniendo sentido.
