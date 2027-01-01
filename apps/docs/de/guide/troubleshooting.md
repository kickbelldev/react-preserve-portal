---
title: Fehlerbehebung
description: Behebe fehlenden Inhalt, zurückgesetzten Zustand, verlorenen Fokus und neu ladende iframes.
---

# Fehlerbehebung

## Es erscheint nichts {#nothing-appears}

Prüfe der Reihe nach:

1. **Ist ein Slot gewählt?** Ohne [`defaultSlot`](../api#default-slot) bleibt der Inhalt ausgeblendet, bis du `setSlotKey('main')` aufrufst.
2. **Ist ein Slot mit diesem Schlüssel gemountet?** Du kannst einen Slot wählen, bevor es ihn gibt, aber der Inhalt erscheint erst, wenn er da ist.
3. **Ist der Slot sichtbar?** Achte auf `display: none` oder eine Größe von null beim Slot und seinen Elternelementen.

Damit findest du heraus, was zutrifft:

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

Ziehe den Portal-Container nicht in den Entwicklertools herum. Die Bibliothek bemerkt das nicht, und ihr Zustand passt dann nicht mehr zur Seite.

## Der Zustand wird beim Verschieben zurückgesetzt {#state-resets-when-the-content-moves}

Etwas mountet den Inhalt neu. Häufige Ursachen:

- `createPortal()` wird in einer Komponente aufgerufen. Verschiebe es nach außen.
- Host wird bedingt gerendert, oder sein `key` ändert sich.
- Der Komponententyp oder der `key` des Inhalts selbst ändert sich.
- Der Router ersetzt das Layout, das Host enthält.

In der Entwicklung führt der Strict Mode Effekte ein zusätzliches Mal aus. Das ist kein erneutes Mounten. Um sicherzugehen, prüfe, ob ein unkontrolliertes input seinen Text behält.

## Ein iframe lädt neu oder der Fokus geht verloren {#an-iframe-reloads-or-focus-is-lost}

iframes behalten ihre Seite nur, wenn all das zutrifft:

- der Browser unterstützt `moveBefore` (Safari nicht)
- beide Slots sind im Moment des Verschiebens auf der Seite
- der Inhalt wird zwischendurch nicht ausgeblendet

Lass also beide Slots gemountet und entferne nicht zuerst den alten. Seit 0.6.0 wird der Fokus [auch in Safari wiederhergestellt](./preservation#without-movebefore), aber iframes laden dort weiterhin neu.

## Ein Video oder Timer läuft trotz Ausblenden weiter {#a-video-or-timer-keeps-running-while-hidden}

Ausblenden entfernt den Inhalt nicht. Beende die Arbeit selbst, wenn `slotKey` zu `null` wird. Die [Video-Anleitung](./video-player) enthält ein vollständiges Beispiel.

Ein Slot kann auch gewählt sein, während er nicht sichtbar ist. `slotKey !== null` bedeutet also nicht, dass der Inhalt zu sehen ist.

## Inhalt nach dem Ausblenden wieder anzeigen {#showing-content-again-after-reset}

Rufe `setSlotKey('main')` auf. Slots bleiben nach `setSlotKey(null)` registriert.

`setSlotKey(null)` löscht nicht den Zustand in deinem Inhalt. Ergänze dafür im Inhalt eine Aktion zum Zurücksetzen oder ändere seinen `key`.

## Der Inhalt erscheint im falschen Slot {#content-appears-in-the-wrong-slot}

Prüfe, ob zwei gemountete Slots dieselbe Portal-ID und denselben Schlüssel verwenden. Der zuletzt registrierte gewinnt. Wird er entfernt, kehrt der Inhalt zum vorherigen zurück. Entwicklungs-Builds warnen bei nicht deklarierten Schlüsseln und bei mehreren Hosts mit einer ID.

Wenn du Elemente selbst registrierst, verwende [die Aufräumfunktion, die `registerTarget` zurückgibt](../api#register-an-external-dom-destination), und ändere die Map `targets` nie direkt.

## Die Bedienelemente passen nicht zum Video {#playback-controls-disagree-with-the-video}

- Übernimm den Zustand aus den Ereignissen `play`, `pause` und `ended` des Videos. Schalte nicht beim Klick einen booleschen Wert um.
- Behandle das Promise, das `play()` zurückgibt. Autoplay-Regeln, eine neue Quelle oder ein Netzwerkfehler können es ablehnen.
- Pausiere, bevor du den Player schließt. Der Browser kann ein ausgeblendetes Video von sich aus pausieren.
- Ignoriere das Ergebnis eines alten `play()`-Aufrufs, nachdem die Quelle gewechselt hat.

Die [Video-Anleitung](./video-player) umgeht das meiste davon mit den Bedienelementen des Browsers.

## CommonJS-Typfehler mit NodeNext {#commonjs-type-errors-with-nodenext}

Aktualisiere auf 0.4.1 oder neuer. Version 0.4.0 enthielt das falsche Deklarationsformat für `require`. Siehe die [Hinweise zum Umstieg](../migration).

## Einen Fehler melden {#report-a-bug}

Öffne ein [Issue auf GitHub](https://github.com/kickbelldev/react-preserve-portal/issues) mit:

- den Versionen von Bibliothek, React und Browser
- Code, der das Problem zeigt
- dem Host und den Slots, die vor und nach dem Verschieben gemountet sind

Lass private Daten und Zugangsdaten weg.
