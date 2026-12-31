---
title: SSR et hydratation
description: Comprenez le HTML du serveur, les frontières client et le moment où le contenu du portail est monté.
---

# SSR et hydratation

Le contenu de `Host` n’est rendu que dans le navigateur, après l’hydratation. Côté serveur, `Host` ne rend rien et chaque `Slot` rend un élément vide.

## Frontières client {#client-boundaries}

Avec Next.js et les autres frameworks qui utilisent React Server Components, placez `createPortal()` et le code qui l’utilise dans un fichier avec `'use client'`.

```tsx [ClientPanel.tsx]
'use client'

import { createPortal } from '@charley-kim/react-preserve-portal'

const Panel = createPortal({
  id: 'persistent-panel',
  slots: ['main'],
  defaultSlot: 'main',
})

export function ClientPanel() {
  return (
    <>
      <Panel.Host>
        <input aria-label="Note" />
      </Panel.Host>
      <Panel.Slot slotKey="main" style={{ minHeight: 120 }} />
    </>
  )
}
```

- Gardez hors de Host le texte dont les moteurs de recherche ont besoin.
- Donnez une taille au Slot, pour que la page ne saute pas quand le contenu apparaît.

## Données côté serveur {#data-on-the-server}

Le serveur part toujours de l’état initial : aucun Slot, et [`defaultSlot`](../api#default-slot) ou `null` comme sélection. Les requêtes ne voient pas l’état les unes des autres.

N’enregistrez pas de données d’utilisateur ou de requête sous l’ID d’un portail, et n’appelez pas `Player.setSlotKey()` côté serveur. Passez les données par les props, comme d’habitude.

## Bibliothèques réservées au navigateur {#browser-only-libraries}

Host ne rend pas son contenu côté serveur, mais le fichier de ce contenu y est tout de même importé. Si une bibliothèque d’édition ou de cartes lit `window` dès son import, chargez-la avec l’import réservé au client de votre framework, comme `next/dynamic` avec `ssr: false`.
