---
title: Cycle de vie et responsabilités
description: Règles pour les premières mesures, Suspense et Activity, les destinations manuelles et la libération des ID de portail.
---

# Cycle de vie et responsabilités

Cette page n’est pas nécessaire pour les déplacements ordinaires. Lisez-la si vous mesurez le contenu dès son premier rendu, utilisez Suspense ou Activity, enregistrez vos propres éléments DOM ou créez des ID de portail dynamiquement.

Une seule règle explique presque tout : React gère ce qui est **à l’intérieur** du conteneur de Host, et la bibliothèque gère **l’endroit** où se trouve ce conteneur.

## Gardez les Slots vides {#keep-slots-empty}

Un Slot n’accepte ni `children` ni `dangerouslySetInnerHTML` ; les deux sont des erreurs de type et lèvent une exception à l’exécution. En les mettant à jour, React écraserait le contenu du portail. Placez les indicateurs de chargement et les contenus provisoires à côté du Slot. Le code extérieur à React ne doit pas non plus modifier le `textContent` ou l’`innerHTML` d’un Slot.

## Attendre que le contenu soit dans la page {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

Par défaut (`"immediate"`), le contenu peut être monté avant que son conteneur soit dans la page. Avec `"connected"`, le premier montage attend : les mesures dans un layout effect et `autoFocus` fonctionnent donc. Cela ne concerne que le premier montage. Les déplacements suivants et le masquage ne remontent jamais le contenu.

- Un contenu présent dans la page peut quand même mesurer zéro, par exemple dans un parent masqué. Utilisez `ResizeObserver` pour les changements de taille ultérieurs.
- Ajoutez vos propres éléments de destination à la page avant de les enregistrer. La bibliothèque n’observe le document que jusqu’à la première connexion, et n’observe pas l’intérieur d’un Shadow DOM.

## Suspense et Activity {#suspense-and-activity}

Le résultat dépend de la partie qui se trouve dans la limite masquée :

| Dans la limite                   | Résultat                                                                         |
| -------------------------------- | -------------------------------------------------------------------------------- |
| Host, avec le Slot à l’extérieur | Le conteneur reste dans son Slot. React masque le contenu et nettoie ses effets. |
| Le Slot sélectionné              | Le Slot peut annuler son enregistrement, ce qui retire le contenu de la page.    |

`setSlotKey(null)` et `reset()` retirent eux aussi le contenu de la page. Si une iframe ne doit pas se recharger, gardez son Slot monté et enregistré.

`Activity` demande React 19.2 ou plus récent. Avec React 19.0 ou 19.1, utilisez la version 0.4.1 ou plus récente de cette bibliothèque, qui corrige la suppression d’un Host masqué.

## Enregistrer vos propres éléments {#registering-your-own-elements}

Chaque enregistrement est distinct, même pour le même élément et la même clé. La fonction de nettoyage ne retire que son propre enregistrement : un ancien nettoyage n’en retire donc jamais un plus récent. `targets` est un instantané en lecture seule, qui ne change que si un élément de destination change.

## Libérer un ID {#dispose}

L’état est stocké par ID jusqu’à la fermeture de la page. Si votre application crée des ID dynamiquement, libérez ceux dont vous n’avez plus besoin :

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- `dispose()` renvoie `true` quand l’état a disparu, y compris s’il n’y en avait pas.
- Il renvoie `false` et ne fait rien tant qu’il reste un Host, un Slot, un hook, un abonné ou un enregistrement manuel, même masqué par Activity.
- Ne l’appelez pas pendant le rendu, ni pendant que des composants avec le même ID sont en train de se monter.
- Les actions que vous avez gardées de `usePortal()` lèvent ensuite une exception. Les anciennes fonctions de nettoyage ne font rien. Remonter le portail repart d’un état neuf.

Pour masquer un portail encore utilisé, appelez plutôt `reset()`.

## Ce qui n’est pas pris en charge {#what-is-not-supported}

- **Les autres documents.** Une destination doit être dans le même document que Host : les fenêtres Document Picture-in-Picture et les documents d’iframe ne fonctionnent donc pas. Les écouteurs d’événements de React ne suivraient pas le contenu.
- **Son propre contenu.** Une destination ne peut être ni le conteneur du portail ni un élément qu’il contient.
- **L’isolation des événements entre racines React.** Si un Slot appartient à une autre racine, les gestionnaires d’événements de cette racine peuvent aussi s’exécuter.
- **La saisie de texte dans un Shadow DOM.** La sélection et la saisie IME n’y sont pas garanties.

Les deux premiers cas sont vérifiés avant tout déplacement et lèvent une erreur.
