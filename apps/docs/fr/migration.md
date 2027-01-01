---
title: Migrer vers la 1.0
description: Remplacez les API supprimées dans la 0.7.0, avec des notes de migration pour les versions antérieures.
---

# Migrer vers la 1.0

Vous pouvez passer directement à la dernière version. Lisez du haut jusqu’à la version que vous utilisez ; chaque section ne liste que ce qu’il faut modifier.

## De 0.7.x à 1.0.0 {#from-0-7-x-to-1-0-0}

Il n’y a rien à modifier. L’API est la même que dans la 0.7.0.

## De 0.6.x à 0.7.0 {#from-0-6-x-to-0-7-0}

Les cinq éléments de l’API marqués comme obsolètes dans la 0.6.2 ont été supprimés. Tout le reste fonctionne comme avant et les prérequis ne changent pas.

| Supprimé                      | À utiliser à la place                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Votre propre état, comme dans le [guide du routage](./guide/routing)                                 |
| `unregisterTarget(key)`       | La fonction de nettoyage renvoyée par [`registerTarget`](./api#register-an-external-dom-destination) |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                       |
| `reset()`                     | `setSlotKey(null)`                                                                                   |

TypeScript signale chaque utilisation restante. En JavaScript, `<Player.Host node={…} />` n’affiche plus rien et ne produit aucune erreur : cherchez donc `node=` dans votre code.

## De 0.5.x à 0.6.0 {#from-0-5-x-to-0-6-0}

**Avec `animate`, le masquage se fait maintenant en fondu.** Auparavant, `setSlotKey(null)` retirait le contenu immédiatement. Désormais, le contenu reste connecté jusqu’à la fin du fondu, soit la moitié de la durée configurée. `slotKey` devient toujours `null` immédiatement. Si votre code ou vos tests s’attendent à ce que l’élément quitte le document tout de suite, attendez la fin du fondu ou n’utilisez pas `animate`. Sans `animate`, le masquage est inchangé.

L’élément qui a le focus peut recevoir un nouvel événement `focus` dans les navigateurs sans `moveBefore`.

## De 0.4.x à 0.5.0 {#from-0-4-x-to-0-5-0}

**Le retrait de slots qui se chevauchent change de comportement.** Quand plusieurs destinations partagent une clé, l’enregistrement le plus récent l’emporte. Le retirer en premier rétablit maintenant le plus récent de ceux qui restent. Pour masquer plutôt le contenu, appelez explicitement `setSlotKey(null)`.

## De 0.3.x à 0.4.0 {#from-0-3-x-to-0-4-0}

- Gardez les Slots vides. Placez les `children` et les contenus provisoires HTML à côté ; `children` et `dangerouslySetInnerHTML` échouent maintenant à la vérification des types et lèvent une exception à l’exécution.
- Traitez `targets` comme une `ReadonlyMap` ; utilisez les actions d’enregistrement au lieu de modifier les instantanés.
- Gardez les destinations dans le document de Host et hors de son propre conteneur. Les déplacements entre documents et les déplacements cycliques sont refusés avant toute modification.

## Depuis 0.2.x {#from-0-2-x}

- Avec TypeScript, il faut la version **5 ou plus récente**.
- Si vous utilisiez `reset()` pour retirer des enregistrements manuels, appelez plutôt les fonctions de nettoyage renvoyées par `registerTarget()`.
- Host n’émet pas de contenu pendant le rendu côté serveur et le monte après l’hydratation. Voyez le [guide SSR](./guide/ssr).

Voyez le [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) pour l’historique complet.
