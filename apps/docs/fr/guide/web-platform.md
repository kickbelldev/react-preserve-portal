---
title: API du navigateur et alternatives
description: Utilisez CSS, un portail React, un popover, un dialog ou Activity quand vous n’avez pas besoin de déplacer un composant actif.
---

# API du navigateur et alternatives

Cette bibliothèque résout un seul problème : déplacer un composant actif vers un autre parent. Si vous voulez seulement changer l’apparence ou l’emplacement visuel, le navigateur ou React ont peut-être déjà ce qu’il vous faut.

## Choisir selon la tâche {#choose-by-task}

| Tâche                                                           | Commencez par                                                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Changer la position ou l’ordre dans une mise en page adaptative | CSS Grid / Flex ; vérifiez si un déplacement du DOM est vraiment nécessaire                                   |
| Afficher un menu ou un popover au-dessus d’autres éléments      | L’[API Popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) native et le positionnement CSS |
| Ouvrir une fenêtre modale avec gestion du focus                 | [`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) et `showModal()`    |
| Masquer et rétablir des onglets au même endroit                 | [`Activity`](https://react.dev/reference/react/Activity) dans React 19.2 ou plus récent                       |
| Afficher du contenu à un autre endroit fixe du DOM              | [`createPortal`](https://react.dev/reference/react-dom/createPortal) de React DOM                             |
| Déplacer le même composant et son DOM entre des destinations    | React Preserve Portal                                                                                         |

Si vous changez l’ordre avec CSS, vérifiez que l’ordre au clavier et avec un lecteur d’écran reste cohérent.
