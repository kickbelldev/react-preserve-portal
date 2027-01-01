---
title: Migrer vers la 0.7
description: Remplacez les API supprimées dans la 0.7.0, avec des notes de migration pour les versions antérieures.
---

# Migrer vers la 0.7

## De 0.6.x à 0.7.0 {#from-0-6-x-to-0-7-0}

Les cinq éléments de l’API marqués comme obsolètes dans la 0.6.2 ont été supprimés. Tout le reste fonctionne comme avant et les prérequis ne changent pas.

| Supprimé                      | À utiliser à la place                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Votre propre état, comme dans le [guide du routage](./guide/routing)                                 |
| `unregisterTarget(key)`       | La fonction de nettoyage renvoyée par [`registerTarget`](./api#register-an-external-dom-destination) |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                       |
| `reset()`                     | `setSlotKey(null)`                                                                                   |

TypeScript signale chaque utilisation restante. En JavaScript, `<Player.Host node={…} />` n’affiche plus rien et ne produit aucune erreur : cherchez donc `node=` dans votre code.

Les sections suivantes décrivent chaque version au moment de sa sortie. Lorsqu’elles mentionnent ces cinq éléments, suivez le tableau ci-dessus.

## De 0.6.1 à 0.6.2 {#from-0-6-1-to-0-6-2}

Le comportement n’a pas changé. Les cinq éléments de l’API supprimés dans la 0.7.0 ont été marqués comme obsolètes, et les éditeurs les affichent barrés. [Voir par quoi les remplacer](#from-0-6-x-to-0-7-0).

## De 0.5.x à 0.6.0 {#from-0-5-x-to-0-6-0}

Les appels existants continuent de fonctionner et les prérequis ne changent pas. Si vous utilisez `Host animate`, lisez plus bas le changement concernant le masquage.

- [`defaultSlot`](./api#default-slot) remplace l’effet qui appelle `setSlotKey('main')` après le montage. Gardez l’effet si le premier slot dépend des props ou de l’URL.
- [`Host className` et `style`](./api#fill-slot) mettent en forme le conteneur qui entoure votre contenu, par exemple pour remplir la hauteur d’un Slot.
- [`Player.setSlotKey()`](./api#set-slot-key) déplace le contenu depuis l’extérieur des composants React. [`Player.useSlotKey()`](./api#use-slot-key) lit la sélection sans nouveau rendu pour les autres changements.
- Le focus, les positions de défilement et les sélections de l’éditeur sont [restaurés après un déplacement](./guide/preservation#without-movebefore) quand le navigateur les perd. L’élément qui a le focus peut recevoir un nouvel événement `focus` dans les navigateurs sans `moveBefore`.

**Avec `animate`, le masquage se fait maintenant en fondu.** Auparavant, `setSlotKey(null)` et `reset()` retiraient le contenu immédiatement. Désormais, le contenu reste connecté jusqu’à la fin du fondu, soit la moitié de la durée configurée. `slotKey` devient toujours `null` immédiatement. Si votre code ou vos tests s’attendent à ce que l’élément quitte le document tout de suite, attendez la fin du fondu ou n’utilisez pas `animate`. Sans `animate`, le masquage est inchangé.

## De 0.4.x à 0.5.0 {#from-0-4-x-to-0-5-0}

Les fabriques existantes, `Host node`, `mountWhen`, les actions du hook et `dispose()` restent pris en charge. Les prérequis restent React/React DOM 18 ou plus récent et TypeScript 5 ou plus récent.

- `Host animate` est une animation de déplacement facultative. Elle est désactivée par défaut ; activez-la avec `true` ou `{ duration, easing }`. Elle respecte la préférence de réduction des animations.
- `Slot ref` expose l’élément DOM de destination. Utilisez un type de ref qui correspond à la balise `as`. React 18 et 19 sont pris en charge.
- L’objet renvoyé par `usePortal()` reste désormais identique tant que l’instantané du portail ne change pas.

**Le retrait de slots qui se chevauchent change de comportement.** Quand plusieurs destinations partagent une clé, l’enregistrement le plus récent l’emporte. Le retirer en premier rétablit maintenant le plus récent de ceux qui restent. Pour masquer plutôt le contenu, appelez explicitement `setSlotKey(null)` ou `reset()`. `unregisterTarget(key)` efface toujours tous les enregistrements de la clé.

Si `moveBefore` échoue pendant un déplacement connecté, la bibliothèque se replie sur `appendChild`. Les nœuds DOM et l’état React restent, mais le focus, les iframes et l’état des médias ne sont pas garantis. Voyez la [référence de l’API](./api) pour les nouvelles options et leurs valeurs par défaut.

## De 0.3.x à 0.4.0 {#from-0-3-x-to-0-4-0}

Les appels de fabrique existants, la prop `node` et les actions du hook restent pris en charge. Cette version mineure, antérieure à la 1.0, restreint plusieurs usages risqués :

- Gardez les Slots vides. Placez les `children` et les contenus provisoires HTML à côté ; `children` et `dangerouslySetInnerHTML` échouent maintenant à la vérification des types et lèvent une exception à l’exécution.
- Traitez `targets` comme une `ReadonlyMap` ; utilisez les actions d’enregistrement au lieu de modifier les instantanés.
- Gardez les destinations dans le document de Host et hors de son propre conteneur. Les déplacements entre documents et les déplacements cycliques sont refusés avant toute modification.

Le montage par défaut reste immédiat. Choisissez `mountWhen="connected"` quand les mesures initiales ou le focus automatique exigent que le contenu soit connecté. Les conteneurs de Host survivent maintenant au masquage par un Suspense/Activity extérieur, nettoyage final compris avec React 18. Le masquage explicite, reset et le retrait des Slots détachent toujours le contenu.

`Player.dispose()` permet de libérer un ID inutilisé une fois tous les propriétaires React et les enregistrements manuels disparus. Il refuse tant qu’il reste des propriétaires, même masqués. Les actions conservées lèvent une exception après une libération réussie ; les nouveaux montages utilisent un nouveau store. Voyez [le guide du cycle de vie](./guide/lifecycle-safety) et la [référence de l’API](./api).

## Depuis 0.2.x {#from-0-2-x}

Les fabriques existantes, les clés de slot, `node` et les méthodes du hook restent disponibles. Lisez les comportements et prérequis de types suivants.

### Children en JSX {#jsx-children}

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

Ne fournissez pas à la fois `node` et `children`. Les littéraux des noms de slots sont inférés sans `as const`, et les déclarations publiées demandent **TypeScript 5 ou plus récent**.

### `reset()` garde les destinations {#reset-keeps-destinations}

Auparavant, `reset()` effaçait aussi les enregistrements de destinations. La version 0.3.0 **masque le contenu et efface `returnPath`**, et garde enregistrées les destinations montées. Vous pouvez de nouveau sélectionner un slot immédiatement.

Si vous utilisiez `reset()` pour retirer des enregistrements manuels, appelez plutôt les fonctions de nettoyage renvoyées par `registerTarget()`.

### Nettoyage des enregistrements et SSR {#registration-cleanup-and-ssr}

`registerTarget()` renvoie maintenant une fonction de nettoyage. Le code existant peut ignorer cette valeur, mais la renvoyer depuis un effet protège les enregistrements plus récents d’un nettoyage périmé.

Host n’émet pas de contenu pendant le rendu côté serveur et le monte après l’hydratation. Voyez le [guide SSR](./guide/ssr). Le contexte et les événements React suivent toujours l’arbre React de Host.

### Déplacements et abonnements {#moves-and-subscriptions}

Les déplacements connectés utilisent `moveBefore` dans les navigateurs compatibles, avec `appendChild` comme repli. Les abonnements au store sont isolés par ID de portail, ce qui réduit les notifications venant de portails sans rapport.

Voyez le [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) pour l’historique complet.
