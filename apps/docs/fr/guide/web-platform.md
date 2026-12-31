---
title: API du navigateur et alternatives
description: Choisissez CSS, les portails React, moveBefore, View Transition ou Activity selon le comportement voulu.
---

# API du navigateur et alternatives

Cette bibliothèque résout un seul problème : déplacer un composant actif vers un autre parent. Si vous voulez seulement changer l’apparence ou l’emplacement visuel, le navigateur ou React ont peut-être déjà ce qu’il vous faut.

## Choisir selon la tâche {#choose-by-task}

| Tâche                                                           | Commencez par                                                               |
| --------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Changer la position ou l’ordre dans une mise en page adaptative | CSS Grid / Flex ; vérifiez si un déplacement du DOM est vraiment nécessaire |
| Afficher un menu ou un popover au-dessus d’autres éléments      | L’API Popover native et le positionnement CSS                               |
| Ouvrir une fenêtre modale avec gestion du focus                 | `<dialog>` et `showModal()`                                                 |
| Masquer et rétablir des onglets au même endroit                 | `Activity` dans React 19.2 ou plus récent                                   |
| Afficher du contenu à un autre endroit fixe du DOM              | `createPortal` de React DOM                                                 |
| Déplacer le même composant et son DOM entre des destinations    | React Preserve Portal                                                       |

Si vous changez l’ordre avec CSS, vérifiez que l’ordre au clavier et avec un lecteur d’écran reste cohérent.

## Comment la bibliothèque utilise `moveBefore` {#how-the-library-uses-movebefore}

`moveBefore` est une méthode du navigateur qui déplace un élément sans le réinitialiser. La bibliothèque l’utilise pour vous quand les deux Slots sont dans la page, et se replie sur `appendChild` sinon. Vous pouvez tester sa disponibilité ainsi :

```ts
const supportsMoveBefore = typeof Element.prototype.moveBefore === 'function'
```

Voyez la [prise en charge par les navigateurs sur MDN](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore#browser_compatibility), et [ce qui survit à un déplacement](./preservation#what-survives) avec et sans cette méthode.

## Animer un déplacement {#animate-a-move}

Dans la plupart des cas, utilisez [`<Host animate>`](../api#animate). Il fonctionne dans tous les navigateurs.

Utilisez plutôt la View Transition du navigateur quand d’autres parties de la page doivent s’animer avec le déplacement. Appelez ceci depuis un gestionnaire de clic, avec le `setSlotKey` de `Player.usePortal()` :

```tsx
import { flushSync } from 'react-dom'

export function moveToMini(setSlotKey: (slot: 'mini') => void) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    setSlotKey('mini')
    return
  }
  const transition = document.startViewTransition(() => {
    flushSync(() => setSlotKey('mini'))
  })
  void transition.ready.catch(() => {})
}
```

`flushSync` oblige React à se mettre à jour avant que le navigateur prenne son instantané. Les déplacements ordinaires n’en ont pas besoin. Dans les navigateurs sans View Transition, ou si les animations sont réduites, le contenu se déplace sans animation. Vous pouvez l’essayer dans la [démo](../playground).

## Combiner avec Activity {#combining-with-activity}

`Activity` (React 19.2) masque le contenu sur place. Il garde l’état et le DOM, et nettoie les effets. Il ne déplace pas le contenu vers un autre parent.

Masquer avec `setSlotKey(null)` est différent : le contenu quitte la page, mais ses effets continuent. Si vous utilisez les deux, voyez [Suspense et Activity](./lifecycle-safety#suspense-and-activity).

## Références

- [MDN: Element.moveBefore](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore)
- [MDN: startViewTransition](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)
- [MDN: Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API)
- [React: Activity](https://react.dev/reference/react/Activity)
- [React: createPortal](https://react.dev/reference/react-dom/createPortal)
