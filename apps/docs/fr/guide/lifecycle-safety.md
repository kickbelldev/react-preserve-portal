---
title: Utilisation avancée
description: Mesurer le contenu dès son premier rendu, utiliser Suspense et Activity, libérer des ID de portail, et ce qui n’est pas pris en charge.
---

# Utilisation avancée

Cette page n’est pas nécessaire pour les déplacements ordinaires. Lisez-la si vous mesurez le contenu dès son premier rendu, utilisez Suspense ou Activity, ou créez des ID de portail dynamiquement.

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

Masquer avec `setSlotKey(null)` est différent : le contenu quitte la page, mais ses effets continuent. Si une iframe ne doit pas se recharger, gardez son Slot monté et enregistré.

`Activity` demande React 19.2 ou plus récent.

## Libérer un ID {#dispose}

L’état est stocké par ID jusqu’à la fermeture de la page : ne créez donc pas un nouvel ID à chaque rendu ou pour chaque élément de liste. Si votre application doit créer des ID dynamiquement, libérez ceux dont vous n’avez plus besoin :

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

Pour masquer un portail encore utilisé, appelez plutôt `setSlotKey(null)`.

## Ce qui n’est pas pris en charge {#what-is-not-supported}

- **Les autres documents.** Une destination doit être dans le même document que Host : les fenêtres Document Picture-in-Picture et les documents d’iframe ne fonctionnent donc pas. Les écouteurs d’événements de React ne suivraient pas le contenu.
- **Son propre contenu.** Une destination ne peut être ni le conteneur du portail ni un élément qu’il contient.
- **L’isolation des événements entre racines React.** Si un Slot appartient à une autre racine, les gestionnaires d’événements de cette racine peuvent aussi s’exécuter.
- **La saisie de texte dans un Shadow DOM.** La sélection et la saisie IME n’y sont pas garanties.

Les deux premiers cas sont vérifiés avant tout déplacement et lèvent une erreur.
