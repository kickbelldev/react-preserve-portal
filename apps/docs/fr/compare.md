---
title: Portails et ViewTransition
description: Comparez createPortal, ViewTransition de React 19.3 et Preserve Portal en suivant les montages, le texte, le compteur et la lecture vidéo.
---

# Portails et ViewTransition

Saisissez une note dans une carte, incrémentez les compteurs et lancez les vidéos. Déplacez les trois cartes de A vers B. Observez celle du centre et vérifiez son nombre de montages.

<PortalPlayground compare />

## Qu’est-ce qui a changé ? {#what-changed}

Les trois cartes utilisent le même composant. L’indicateur compare le nœud DOM du champ avant et après le déplacement. Le nombre de montages commence à un et augmente à chaque nouvelle instance.

Quand la cible de [createPortal](https://react.dev/reference/react-dom/createPortal) change, React recrée le contenu. La note s’efface, le compteur revient à zéro et la nouvelle vidéo reste en pause au début.

Au centre, [ViewTransition](https://react.dev/reference/react/ViewTransition#animating-a-shared-element) de React 19.3 associe la carte sortante et la carte entrante par leur nom. Une seule carte semble se déplacer, même si une nouvelle instance est montée. Si seule la mise en page change, la même instance peut conserver son état.

Preserve Portal déplace le même conteneur entre deux Slots avec `Host animate`. Le champ et le compteur sont conservés. [La lecture dépend du navigateur](./guide/preservation#what-survives).
