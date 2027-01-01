---
title: Animation
description: Animez les déplacements et le masquage avec Host animate, ou toute la page avec une View Transition.
---

# Animation

Host fait glisser et redimensionne le contenu de l’ancien Slot au nouveau. Cela fonctionne avec n’importe quel contenu, sans autre bibliothèque.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

## Ce que l’on voit {#what-you-see}

| Situation                                | Ce que vous voyez                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------- |
| Déplacement vers un autre Slot           | Se déplace pendant 450 ms avec un léger dépassement, `cubic-bezier(.2,.9,.3,1.08)`     |
| Masquage, ou nouvel affichage            | Fondu pendant la moitié de la durée.                                                   |
| Nouveau déplacement avant la fin         | Continue depuis la position actuelle du contenu                                        |
| Slots de tailles différentes             | Mise à l’échelle uniforme selon la largeur : le texte et la vidéo ne sont pas déformés |
| L’utilisateur préfère moins d’animations | Aucune animation                                                                       |
| Départ d’un parent masqué                | Aucune animation                                                                       |

**Pendant le fondu de sortie**, le contenu reste dans la page, mais ignore les clics et le clavier, et perd le focus s’il l’avait. `slotKey` devient `null` tout de suite : le code qui met une vidéo en pause sur `null` n’est donc pas retardé. Si le Slot sélectionné est lui-même démonté, le contenu est retiré immédiatement.

**Si la hauteur du contenu change avec sa largeur**, la hauteur supplémentaire se dévoile pendant le déplacement. La hauteur perdue disparaît au début du déplacement.

**Le contenu est dessiné au-dessus de la page pendant son déplacement** : les éléments situés plus loin dans le document ne le recouvrent donc pas en chemin. Pour choisir vous-même le niveau, définissez `zIndex` dans le `style` de Host. Si le nouveau Slot se trouve dans un élément avec `overflow: hidden` ou avec son propre contexte d’empilement (comme `position: fixed` ou un `z-index`), le contenu reste à l’intérieur de cet élément. Utilisez une [View Transition](#view-transition) s’il doit franchir une telle limite.

**Performances.** La bibliothèque mesure une fois avant et une fois après un déplacement, pas à chaque image. L’animation ne change que `transform`, `opacity` et `clip-path` : elle ne provoque donc aucun recalcul de mise en page. Sans `animate`, rien n’est mesuré.

## View Transition {#view-transition}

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
