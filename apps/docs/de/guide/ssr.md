---
title: SSR und Hydration
description: Verstehe das HTML vom Server, Client-Grenzen und den Zeitpunkt, zu dem der Portal-Inhalt gemountet wird.
---

# SSR und Hydration

Der Inhalt in `Host` wird nur im Browser gerendert, nach der Hydration. Auf dem Server rendert `Host` nichts, und jeder `Slot` rendert ein leeres Element.

## Client-Grenzen {#client-boundaries}

In Next.js und anderen Frameworks mit React Server Components gehören `createPortal()` und der Code, der es verwendet, in eine Datei mit `'use client'`.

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

- Lass Text, den Suchmaschinen brauchen, außerhalb von Host.
- Gib dem Slot eine Größe, damit die Seite nicht springt, wenn der Inhalt erscheint.

## Daten auf dem Server {#data-on-the-server}

Der Server beginnt immer mit dem Anfangszustand: keine Slots und [`defaultSlot`](../api#default-slot) oder `null` als Auswahl. Anfragen sehen den Zustand anderer Anfragen nicht.

Speichere keine Benutzer- oder Anfragedaten unter einer Portal-ID, und rufe `Player.setSlotKey()` nicht auf dem Server auf. Übergib Daten wie gewohnt über Props.

## Bibliotheken nur für den Browser {#browser-only-libraries}

Host rendert seinen Inhalt nicht auf dem Server, aber die Datei des Inhalts wird dort trotzdem importiert. Wenn eine Editor- oder Kartenbibliothek schon beim Import `window` liest, lade sie mit dem reinen Client-Import deines Frameworks, etwa `next/dynamic` mit `ssr: false`.
