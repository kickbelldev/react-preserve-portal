---
title: API-Referenz
description: Typen, Standardwerte und Verhalten von createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey und dispose.
---

# API-Referenz

Diese Seite führt jede Option und ihre Wirkung auf. Wenn du neu hier bist, beginne mit dem [Schnellstart](./guide/quick-start).

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| Option        | Typ                                      | Bedeutung                                                                                                                          |
| ------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                                 | Schlüssel, unter dem eine geladene Instanz der Bibliothek den Zustand teilt. Verwende für jedes unabhängige Portal eine eigene ID. |
| `slots`       | `readonly string[]`                      | Erlaubte Slot-Schlüssel. TypeScript 5+ leitet Literale automatisch ab.                                                             |
| `defaultSlot` | Ein deklarierter Slot-Schlüssel / keiner | Der am Anfang gewählte Slot. Ohne ihn beginnt der Inhalt ausgeblendet. Ab 0.6.0.                                                   |

Rufe es einmal auf, außerhalb von Komponenten. Ein Aufruf während des Renderns erzeugt neue Komponententypen und mountet den Inhalt neu. TypeScript prüft die Slot-Namen; Werte in reinem JavaScript werden nicht geprüft.

### In einem Slot starten {#default-slot}

Zeige den Inhalt von Anfang an, ohne `setSlotKey` aufzurufen. Ab 0.6.0.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- Die Option gilt einmal, wenn der Zustand des Portals zum ersten Mal entsteht. Mountest du Host erneut, bleibt der aktuelle Slot.
- Rufst du `setSlotKey` vor dem Mounten auf, wird jener Slot verwendet.
- Der Server beginnt mit demselben Slot, die Hydration passt also.
- Mit `animate` wird dieses erste Erscheinen nicht eingeblendet.
- Wenn mehrere Aufrufe von `createPortal` eine ID teilen, gib ihnen denselben `defaultSlot`.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | Typ / Standard                               | Bedeutung                                                                                                                                      |
| ----------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | Inhalt, der erhalten bleiben soll. Gib entweder `children` oder `node` an.                                                                     |
| `node`      | `ReactNode`                                  | Prop für den Inhalt, aus Kompatibilitätsgründen beibehalten. Veraltet; siehe [was du stattdessen verwendest](./migration#from-0-6-1-to-0-6-2). |
| `as`        | HTML-Tag / `'div'`                           | Tag des Containers, beim Erzeugen festgelegt. Lass es gleich, solange er gemountet ist.                                                        |
| `className` | `string`                                     | Klasse des Containers, der den Inhalt umschließt. Ab 0.6.0.                                                                                    |
| `style`     | `CSSProperties`                              | Inline-Stil dieses Containers. Ab 0.6.0.                                                                                                       |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Mountet den Inhalt sofort oder wartet auf die erste Verbindung mit dem Dokument.                                                               |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Animiert beim Slot-Wechsel von der alten zur neuen Position. Siehe [unten](#animate).                                                          |

`mountWhen="connected"` hilft, wenn der Inhalt sich beim ersten Rendern selbst misst oder `autoFocus` verwendet. [Details](./guide/lifecycle-safety#mount-after-connecting).

Host akzeptiert keine weiteren HTML-Attribute und keine ref. Setze Ereignisse und ARIA-Attribute auf deinen Inhalt oder auf den Slot. Auf dem Server rendert Host nichts.

### Einen Slot ausfüllen {#fill-slot}

Der Container von Host liegt zwischen dem Slot und deinem Inhalt. Inhalt mit `height: 100%` braucht auch für diesen Container eine Höhe:

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` funktioniert wie bei jedem React-Element. Eine Änderung mountet den Inhalt nicht neu.

Setze mit `animate` hier weder `transform` noch `opacity` oder `clip-path`, weil die Animation sie verwendet. Setze sie stattdessen auf deinen Inhalt.

### Animation beim Verschieben {#animate}

Host lässt den Inhalt vom alten zum neuen Slot gleiten und skaliert ihn. Das funktioniert mit jedem Inhalt und braucht keine weitere Bibliothek. Ab 0.5.0.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| Situation                                          | Was du siehst                                                                        |
| -------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Verschieben in einen anderen Slot                  | Bewegt sich 450 ms lang mit leichtem Überschwingen, `cubic-bezier(.2,.9,.3,1.08)`    |
| Ausblenden oder erneutes Anzeigen                  | Blendet über die halbe Dauer. Beim Ausblenden ab 0.6.0.                              |
| Erneutes Verschieben vor dem Ende                  | Läuft von der momentanen Position des Inhalts weiter                                 |
| Slots unterschiedlicher Größe                      | Skaliert gleichmäßig passend zur Breite, sodass Text und Video nicht verzerrt werden |
| Der Benutzer bevorzugt reduzierte Bewegung         | Keine Animation                                                                      |
| Verschieben aus einem ausgeblendeten Elternelement | Keine Animation                                                                      |

**Während des Ausblendens** bleibt der Inhalt auf der Seite, ignoriert aber Klicks und Tastatur und verliert den Fokus, falls er ihn hatte. `slotKey` wird sofort zu `null`, Code, der ein Video bei `null` pausiert, wird also nicht verzögert. Wird der gewählte Slot selbst entfernt, verschwindet der Inhalt sofort.

**Wenn sich die Höhe des Inhalts mit seiner Breite ändert**, wird zusätzliche Höhe während des Verschiebens aufgedeckt (ab 0.6.0). Wegfallende Höhe verschwindet zu Beginn des Verschiebens.

**Während des Verschiebens wird der Inhalt über der Seite gezeichnet**, sodass Elemente weiter hinten im Dokument ihn unterwegs nicht verdecken. Um die Ebene selbst zu wählen, setze `zIndex` im `style` von Host. Liegt der neue Slot in einem Element mit `overflow: hidden` oder mit eigenem Stapelkontext (etwa durch `position: fixed` oder einen `z-index`), bleibt der Inhalt innerhalb dieses Elements. Verwende eine [View Transition](./guide/web-platform), wenn er eine solche Grenze überqueren muss.

**Leistung.** Die Bibliothek misst einmal vor und einmal nach einem Verschieben, nicht in jedem Frame. Die Animation ändert nur `transform`, `opacity` und `clip-path` und löst daher keine Layout-Berechnung aus, während sie läuft. Ohne `animate` wird nichts gemessen.

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| Prop           | Typ / Standard                  | Bedeutung                                                       |
| -------------- | ------------------------------- | --------------------------------------------------------------- |
| `slotKey`      | Ein deklarierter Slot-Schlüssel | Kennzeichnet dieses Ziel.                                       |
| `as`           | HTML-Tag / `'div'`              | Tag des Ziels. Verwende ein Element, das Kinder enthalten kann. |
| `ref`          | `Ref` für das Tag               | Erhält das Zielelement, zum Beispiel zum Messen.                |
| HTML-Attribute | `HTMLAttributes` je nach Tag    | `className`, `id`, Ereignisse, ARIA, data-Attribute und mehr.   |

Ein Slot muss leer bleiben. `children` und `dangerouslySetInnerHTML` sind Typfehler und lösen zur Laufzeit einen Fehler aus. Setze Platzhalter daneben.

Um ein Element zu verwenden, das React nicht rendert, [registriere es selbst](#register-an-external-dom-destination).

**Wenn zwei Slots einen Schlüssel teilen**, gewinnt der zuletzt registrierte. Wird er entfernt, kehrt der Inhalt zum vorherigen zurück. Überlappende Slots während einer Ausgangsanimation verlieren den Inhalt also nicht.

**Warnungen in der Entwicklung.** Entwicklungs-Builds warnen je einmal vor:

- mehr als einem Host für eine ID
- einem Slot-Schlüssel, der nicht deklariert wurde
- einer ID, die mit unterschiedlichen `slots` erzeugt wurde
- einem Host, dessen `as` sich nach dem Mounten ändert

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| Element                        | Typ                                 | Verhalten                                                                                                                                                                        |
| ------------------------------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slotKey`                      | Slot-Schlüssel oder `null`          | Aktuelle Auswahl; anfangs `defaultSlot` oder `null`.                                                                                                                             |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Wählt ein Ziel oder blendet mit `null` aus.                                                                                                                                      |
| `returnPath`                   | `string \| null`                    | Optionale Angabe für den Router; anfangs `null`. Veraltet; siehe [was du stattdessen verwendest](./migration#from-0-6-1-to-0-6-2).                                               |
| `setReturnPath(path)`          | `(string \| null) => void`          | Setzt diese Angabe, ohne die URL zu ändern. Veraltet; siehe [was du stattdessen verwendest](./migration#from-0-6-1-to-0-6-2).                                                    |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Snapshot der registrierten Ziele. Ändere ihn nicht.                                                                                                                              |
| `registerTarget(key, element)` | Gibt `() => void` zurück            | Registriert ein manuelles Ziel und gibt eine Aufräumfunktion zurück, die nur diese Registrierung entfernt.                                                                       |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | Entfernt alle Registrierungen eines Schlüssels. Veraltet; siehe [was du stattdessen verwendest](./migration#from-0-6-1-to-0-6-2).                                                |
| `reset()`                      | `() => void`                        | Blendet den Inhalt aus und löscht `returnPath`. Ziele und innerer Zustand des Inhalts bleiben. Veraltet; siehe [was du stattdessen verwendest](./migration#from-0-6-1-to-0-6-2). |

**Ist der Inhalt auf der Seite?** `slotKey` sagt nur, was gewählt ist. Der Slot kann fehlen oder ausgeblendet sein. Prüfe mit `slotKey !== null && targets.has(slotKey)`, ob der gewählte Slot gemountet ist.

**Abhängigkeiten von Effekten.** Die Funktionen ändern sich nie, und das zurückgegebene Objekt ändert sich nur mit dem Zustand. Du kannst beides als Abhängigkeit verwenden.

**Erneutes Rendern.** Der Hook reagiert auf jede Änderung an diesem Portal, auch auf die Registrierung eines Slots. Um nur der Auswahl zu folgen, verwende [`useSlotKey()`](#use-slot-key).

### Ein externes DOM-Ziel registrieren {#register-an-external-dom-destination}

Verwende das, wenn das Ziel ein Element ist, das React nicht rendert. Für alles andere verwende `Slot`.

```tsx
import { useEffect } from 'react'

function ExternalTarget({ element }: { element: HTMLElement | null }) {
  const { registerTarget } = Player.usePortal()
  useEffect(() => {
    if (!element) return
    return registerTarget('mini', element)
  }, [element, registerTarget])
  return null
}
```

Gib die Aufräumfunktion aus deinem Effekt zurück. Sie entfernt nur ihre eigene Registrierung.

Das Element muss im selben Dokument wie Host und außerhalb des portaleigenen Containers liegen. Sonst löst das Verschieben einen Fehler aus, bevor sich etwas ändert.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

Gibt den gewählten Slot zurück und rendert nur neu, wenn er sich ändert. Ab 0.6.0.

Verwende es statt `usePortal()`, wenn eine Komponente nur wissen muss, welcher Slot gewählt ist. Das zählt in Listen, in denen jede Zeile einen Slot mountet, weil `usePortal()` für jeden davon neu rendert. Um den Inhalt auch zu verschieben, kombiniere es mit [`setSlotKey`](#set-slot-key).

## `setSlotKey(key)` {#set-slot-key}

Verschiebt den Inhalt von überall aus, etwa aus einem Router-Callback oder per Tastenkürzel. Ab 0.6.0.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Du kannst es aufrufen, bevor Host oder ein Slot gemountet ist.
- Rufe es in Ereignissen oder Effekten auf, nicht während des Renderns.
- Rufe es nicht auf dem Server auf, wo sich Anfragen denselben Zustand teilen.
- Es funktioniert auch nach `dispose()`. Die Aktion aus `usePortal()` nicht.

## `dispose(): boolean`

Gibt den Zustand einer nicht mehr verwendeten ID frei, in Apps, die Portale dynamisch erzeugen. Verschieben, Ausblenden und Routenwechsel brauchen es nicht.

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

Gibt `true` zurück, wenn der Zustand weg ist, und `false`, solange ihn noch etwas verwendet. Die Regeln stehen unter [Eine ID freigeben](./guide/lifecycle-safety#dispose).

## Öffentliche Typen {#public-types}

Importiere `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn` und `TypedPortal` mit `import type` aus dem Hauptpfad des Pakets. Interne Pfade zum Store und zu Komponenten gehören nicht zur öffentlichen API.
