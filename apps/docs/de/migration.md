---
title: Umstieg auf 0.7
description: Ersatz für die in 0.7.0 entfernten APIs, dazu Hinweise für den Umstieg von früheren Versionen.
---

# Umstieg auf 0.7

## Von 0.6.x auf 0.7.0 {#from-0-6-x-to-0-7-0}

Die fünf Teile der API, die 0.6.2 als veraltet markiert hat, sind entfernt. Alles andere funktioniert wie bisher, und die Voraussetzungen bleiben gleich.

| Entfernt                      | Stattdessen                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Eigener Zustand, wie in der [Routing-Anleitung](./guide/routing)                                   |
| `unregisterTarget(key)`       | Die Aufräumfunktion, die [`registerTarget`](./api#register-an-external-dom-destination) zurückgibt |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                     |
| `reset()`                     | `setSlotKey(null)`                                                                                 |

TypeScript meldet jede verbliebene Verwendung. In reinem JavaScript zeigt `<Player.Host node={…} />` ohne Fehlermeldung nichts mehr an. Suche deshalb in deinem Code nach `node=`.

Die folgenden Abschnitte beschreiben jede Version zum Zeitpunkt ihrer Veröffentlichung. Wo sie diese fünf erwähnen, gilt die Tabelle oben.

## Von 0.6.1 auf 0.6.2 {#from-0-6-1-to-0-6-2}

Das Verhalten hat sich nicht geändert. Die fünf Teile der API, die 0.7.0 entfernt, wurden als veraltet markiert, und Editoren zeigen sie durchgestrichen an. [Was du stattdessen verwendest](#from-0-6-x-to-0-7-0).

## Von 0.5.x auf 0.6.0 {#from-0-5-x-to-0-6-0}

Bestehende Aufrufe funktionieren weiter, und die Voraussetzungen sind unverändert. Wenn du `Host animate` verwendest, lies unten die Änderung beim Ausblenden.

- [`defaultSlot`](./api#default-slot) ersetzt den Effekt, der nach dem Mounten `setSlotKey('main')` aufruft. Behalte den Effekt, wenn der erste Slot von Props oder der URL abhängt.
- [`Host className` und `style`](./api#fill-slot) gestalten den Container um deinen Inhalt, etwa um die Höhe eines Slots auszufüllen.
- [`Player.setSlotKey()`](./api#set-slot-key) verschiebt Inhalt von außerhalb der React-Komponenten. [`Player.useSlotKey()`](./api#use-slot-key) liest die Auswahl, ohne bei anderen Änderungen neu zu rendern.
- Fokus, Scrollpositionen und Editor-Auswahlen werden [nach einem Verschieben wiederhergestellt](./guide/preservation#without-movebefore), wenn der Browser sie verwirft. In Browsern ohne `moveBefore` kann das fokussierte Element ein weiteres `focus`-Ereignis erhalten.

**Mit `animate` verschwindet der Inhalt beim Ausblenden jetzt allmählich.** Bisher entfernten `setSlotKey(null)` und `reset()` den Inhalt sofort. Jetzt bleibt er verbunden, bis die Animation nach der Hälfte der eingestellten Dauer endet. `slotKey` wird weiterhin sofort zu `null`. Wenn dein Code oder deine Tests erwarten, dass das Element das Dokument sofort verlässt, warte das Ende ab oder verzichte auf `animate`. Ohne `animate` ist das Ausblenden unverändert.

## Von 0.4.x auf 0.5.0 {#from-0-4-x-to-0-5-0}

Bestehende Factories, `Host node`, `mountWhen`, Hook-Aktionen und `dispose()` werden weiterhin unterstützt. Voraussetzung bleiben React/React DOM 18 oder neuer und TypeScript 5 oder neuer.

- `Host animate` ist eine optionale Animation beim Verschieben. Standardmäßig ist sie aus; schalte sie mit `true` oder `{ duration, easing }` ein. Sie berücksichtigt reduzierte Bewegung.
- `Slot ref` gibt Zugriff auf das DOM-Element des Ziels. Verwende einen ref-Typ, der zum `as`-Tag passt. React 18 und 19 werden unterstützt.
- Das von `usePortal()` zurückgegebene Objekt bleibt jetzt identisch, bis sich der Snapshot des Portals ändert.

**Das Entfernen überlappender Slots verhält sich anders.** Teilen mehrere Ziele einen Schlüssel, gewinnt die neueste Registrierung. Wird sie zuerst entfernt, gilt jetzt wieder die neueste der verbleibenden. Um den Inhalt stattdessen auszublenden, rufe ausdrücklich `setSlotKey(null)` oder `reset()` auf. `unregisterTarget(key)` löscht weiterhin alle Registrierungen des Schlüssels.

Schlägt `moveBefore` bei einem verbundenen Verschieben fehl, weicht die Bibliothek auf `appendChild` aus. DOM-Knoten und React-State bleiben, aber Fokus, iframes und Medienzustand sind nicht garantiert. Die neuen Optionen und Standardwerte stehen in der [API-Referenz](./api).

## Von 0.3.x auf 0.4.0 {#from-0-3-x-to-0-4-0}

Bestehende Factory-Aufrufe, die Prop `node` und Hook-Aktionen werden weiterhin unterstützt. Diese Minor-Version vor 1.0 schränkt einige unsichere Verwendungen ein:

- Lass Slots leer. Setze `children` und HTML-Platzhalter daneben; `children` und `dangerouslySetInnerHTML` scheitern jetzt an der Typprüfung und lösen zur Laufzeit einen Fehler aus.
- Behandle `targets` als `ReadonlyMap`; verwende die Registrierungsaktionen, statt Snapshots zu ändern.
- Lass Ziele im Dokument von Host und außerhalb seines eigenen Containers. Verschiebungen zwischen Dokumenten und zyklische Verschiebungen werden abgelehnt, bevor sich etwas ändert.

Standardmäßig wird weiterhin sofort gemountet. Wähle `mountWhen="connected"`, wenn erste Messungen oder der Autofokus eine Verbindung zum Dokument brauchen. Host-Container überstehen jetzt das Ausblenden durch ein äußeres Suspense/Activity, einschließlich des abschließenden Aufräumens in React 18. Ausdrückliches Ausblenden, reset und entfernte Slots lösen den Inhalt weiterhin von der Seite.

`Player.dispose()` gibt optional eine ungenutzte ID frei, nachdem alle React-Besitzer und manuellen Registrierungen weg sind. Solange Besitzer übrig sind, auch ausgeblendete, lehnt es ab. Aufbewahrte Aktionen lösen nach erfolgreichem Freigeben einen Fehler aus; neues Mounten verwendet einen neuen Store. Siehe [die Anleitung zum Lebenszyklus](./guide/lifecycle-safety) und die [API-Referenz](./api).

## Von 0.2.x {#from-0-2-x}

Bestehende Factories, Slot-Schlüssel, `node` und Hook-Methoden bleiben verfügbar. Beachte das folgende Verhalten und die Typanforderungen.

### Children in JSX {#jsx-children}

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

Gib nicht gleichzeitig `node` und `children` an. Literale von Slot-Namen werden ohne `as const` abgeleitet, und die veröffentlichten Deklarationen brauchen **TypeScript 5 oder neuer**.

### `reset()` behält Ziele {#reset-keeps-destinations}

Früher löschte `reset()` auch die Registrierungen der Ziele. Version 0.3.0 **blendet den Inhalt aus und löscht `returnPath`**; gemountete Ziele bleiben registriert. Du kannst sofort wieder einen Slot wählen.

Wenn du mit `reset()` manuelle Registrierungen entfernt hast, rufe stattdessen die Aufräumfunktionen auf, die `registerTarget()` zurückgibt.

### Registrierungen aufräumen und SSR {#registration-cleanup-and-ssr}

`registerTarget()` gibt jetzt eine Aufräumfunktion zurück. Bestehender Code kann den Rückgabewert ignorieren, aber wenn du ihn aus einem Effekt zurückgibst, sind neuere Registrierungen vor veraltetem Aufräumen geschützt.

Host gibt beim Rendern auf dem Server keinen Inhalt aus und mountet ihn nach der Hydration. Siehe die [SSR-Anleitung](./guide/ssr). React-Kontext und React-Ereignisse folgen weiterhin dem React-Baum von Host.

### Verschieben und Abonnements {#moves-and-subscriptions}

Verbundenes Verschieben verwendet `moveBefore` in Browsern, die es unterstützen, und sonst `appendChild`. Store-Abonnements sind nach Portal-ID getrennt, was Benachrichtigungen von unbeteiligten Portalen verringert.

Den vollständigen Verlauf findest du im [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md).
