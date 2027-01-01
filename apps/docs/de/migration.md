---
title: Umstieg auf 1.0
description: Ersatz für die in 0.7.0 entfernten APIs, dazu Hinweise für den Umstieg von früheren Versionen.
---

# Umstieg auf 1.0

Du kannst direkt auf die neueste Version aktualisieren. Lies von oben bis zu der Version, die du jetzt verwendest. Jeder Abschnitt nennt nur, was du ändern musst.

## Von 0.7.x auf 1.0.0 {#from-0-7-x-to-1-0-0}

Du musst nichts ändern. Die API ist dieselbe wie in 0.7.0.

## Von 0.6.x auf 0.7.0 {#from-0-6-x-to-0-7-0}

Die fünf Teile der API, die 0.6.2 als veraltet markiert hat, sind entfernt. Alles andere funktioniert wie bisher, und die Voraussetzungen bleiben gleich.

| Entfernt                      | Stattdessen                                                                                        |
| ----------------------------- | -------------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Eigener Zustand, wie in der [Routing-Anleitung](./guide/routing)                                   |
| `unregisterTarget(key)`       | Die Aufräumfunktion, die [`registerTarget`](./api#register-an-external-dom-destination) zurückgibt |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                     |
| `reset()`                     | `setSlotKey(null)`                                                                                 |

TypeScript meldet jede verbliebene Verwendung. In reinem JavaScript zeigt `<Player.Host node={…} />` ohne Fehlermeldung nichts mehr an. Suche deshalb in deinem Code nach `node=`.

## Von 0.5.x auf 0.6.0 {#from-0-5-x-to-0-6-0}

**Mit `animate` verschwindet der Inhalt beim Ausblenden jetzt allmählich.** Bisher entfernte `setSlotKey(null)` den Inhalt sofort. Jetzt bleibt er verbunden, bis die Animation nach der Hälfte der eingestellten Dauer endet. `slotKey` wird weiterhin sofort zu `null`. Wenn dein Code oder deine Tests erwarten, dass das Element das Dokument sofort verlässt, warte das Ende ab oder verzichte auf `animate`. Ohne `animate` ist das Ausblenden unverändert.

In Browsern ohne `moveBefore` kann das fokussierte Element ein weiteres `focus`-Ereignis erhalten.

## Von 0.4.x auf 0.5.0 {#from-0-4-x-to-0-5-0}

**Das Entfernen überlappender Slots verhält sich anders.** Teilen mehrere Ziele einen Schlüssel, gewinnt die neueste Registrierung. Wird sie zuerst entfernt, gilt jetzt wieder die neueste der verbleibenden. Um den Inhalt stattdessen auszublenden, rufe ausdrücklich `setSlotKey(null)` auf.

## Von 0.3.x auf 0.4.0 {#from-0-3-x-to-0-4-0}

- Lass Slots leer. Setze `children` und HTML-Platzhalter daneben; `children` und `dangerouslySetInnerHTML` scheitern jetzt an der Typprüfung und lösen zur Laufzeit einen Fehler aus.
- Behandle `targets` als `ReadonlyMap`; verwende die Registrierungsaktionen, statt Snapshots zu ändern.
- Lass Ziele im Dokument von Host und außerhalb seines eigenen Containers. Verschiebungen zwischen Dokumenten und zyklische Verschiebungen werden abgelehnt, bevor sich etwas ändert.

## Von 0.2.x {#from-0-2-x}

- Mit TypeScript brauchst du Version **5 oder neuer**.
- Wenn du mit `reset()` manuelle Registrierungen entfernt hast, rufe stattdessen die Aufräumfunktionen auf, die `registerTarget()` zurückgibt.
- Host gibt beim Rendern auf dem Server keinen Inhalt aus und mountet ihn nach der Hydration. Siehe die [SSR-Anleitung](./guide/ssr).

Den vollständigen Verlauf findest du im [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md).
