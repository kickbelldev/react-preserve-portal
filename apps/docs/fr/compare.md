---
title: Comparer avec React DOM
description: Déplacez le même composant avec React DOM et Preserve Portal pour comparer le texte, l’état React et la lecture vidéo.
---

# Comparer avec React DOM

Écrivez dans une carte pour modifier les deux notes. Ajoutez un aux deux compteurs, lancez les vidéos et déplacez les deux cartes de A vers B.

<PortalPlayground compare />

## Qu’est-ce qui a changé ? {#what-changed}

Les deux cartes utilisent le même composant. Au-dessus de chaque carte, un indicateur précise si le champ de saisie est toujours le même nœud DOM.

Quand la destination change, [React DOM](https://react.dev/reference/react-dom/createPortal) recrée le contenu du portail. La note s’efface, le compteur revient à zéro et la vidéo revient au début.

Preserve Portal déplace le conteneur existant. La note et l’état React sont conservés. [La lecture vidéo dépend du navigateur](./guide/preservation#what-survives).
