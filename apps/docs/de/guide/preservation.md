---
title: Wie der Zustand erhalten bleibt
description: Sieh, was ein Verschieben in welchem Browser übersteht, was das Ausblenden bewirkt und wie lange der Inhalt lebt.
---

# Wie der Zustand erhalten bleibt

`Host` erzeugt ein Container-Element und rendert deinen Inhalt immer dort hinein. Wählst du einen anderen Slot, wandert der Container. React rendert weiter in dasselbe Element und hat daher keinen Grund, etwas neu zu mounten.

## Was bleibt erhalten? {#what-survives}

Beim Verschieben zwischen zwei Slots, die beide auf der Seite sind:

|                                                                         | Chrome und Edge 133+, Firefox 144+ | Safari und ältere Versionen                         |
| ----------------------------------------------------------------------- | ---------------------------------- | --------------------------------------------------- |
| DOM-Knoten, React-State, Eingabewerte, Canvas und WebGL                 | Bleiben                            | Bleiben                                             |
| Fokus, Scrollposition, Editor-Cursor                                    | Bleiben                            | [Werden wiederhergestellt](#without-movebefore)     |
| Videowiedergabe                                                         | Bleibt                             | [Bleibt in den meisten Fällen](#without-movebefore) |
| Inhalt von iframes, CSS-Animationen                                     | Bleiben                            | Beginnen von vorn                                   |
| Vollbild                                                                | Bleibt                             | Endet                                               |
| Text, der noch zusammengesetzt wird, etwa auf Koreanisch oder Japanisch | Kann abbrechen                     | Kann abbrechen                                      |

Bei anderen Änderungen bleibt weniger erhalten:

| Was passiert                                      | DOM-Knoten, React-State, Canvas | Fokus, Wiedergabe, iframes |
| ------------------------------------------------- | ------------------------------- | -------------------------- |
| Du blendest den Inhalt mit `setSlotKey(null)` aus | Bleiben                         | Können verloren gehen      |
| Der gewählte Slot wird von der Seite entfernt     | Bleiben                         | Können verloren gehen      |
| `Host` wird entfernt, oder sein `key` ändert sich | Gehen verloren                  | Gehen verloren             |

**Worauf du dich verlassen kannst.** „Bleibt“ und „Wird wiederhergestellt“ sind Zusagen: Automatische Tests prüfen sie in echten Browsern, und wenn etwas davon nicht mehr stimmt, behandeln wir es als Fehler. „In den meisten Fällen“ und „kann“ sind keine Zusagen. Sieh diese Fälle in deiner App vor.

**Eine Ausnahme in Firefox.** CSS-Animationen beginnen von vorn, wenn der Inhalt sowohl ein `<iframe>` als auch das `<style>` mit ihren `@keyframes` enthält. Das passiert in Firefox auch mit `moveBefore` allein. Lass dieses `<style>` außerhalb von `Host`.

**Text in Komposition.** Verschieben Sie den Inhalt möglichst erst nach dem Event `compositionend`. Ein Verschieben mittendrin kann die Silbe trennen, und Browser melden dem Editor nicht immer, dass die Komposition beendet ist. In unserem Test mit Chromium bemerkte Quill den danach getippten Text erst, als eine weitere Komposition abgeschlossen war.

::: warning Ausblenden ist nicht Pausieren
Ausgeblendeter Inhalt bleibt gemountet. Seine Effekte, Timer und Abonnements laufen weiter. Um ein Video anzuhalten, rufe selbst `pause()` auf.
:::

### Browser ohne `moveBefore` {#without-movebefore}

Neuere Browser haben `moveBefore`, das ein Element verschiebt, ohne es zurückzusetzen. Die Bibliothek verwendet es, wann immer es geht. Safari unterstützt es Stand Dezember 2026 nicht. Dort fügt die Bibliothek den Container mit `appendChild` neu ein und repariert danach, was der Browser verworfen hat. Das ist neu in 0.6.0.

- **Der Fokus** kehrt zu dem Element zurück, das ihn hatte. Dieses Element erhält ein weiteres `focus`-Ereignis.
- **Scrollpositionen** im Inhalt kommen ohne Scroll-Animation zurück, außer in einem Shadow DOM.
- **Videos** laufen in den meisten Fällen weiter. Die Bibliothek berechnet das Layout des Inhalts direkt nach dem Verschieben, weil Safari sonst die Videoausgabe neu aufbauen und der Ton springen oder etwa eine Sekunde stocken kann. Getestet wurde das in Safari unter macOS und im Simulator von iOS 27.3, nicht auf einem echten iPhone.

iframes laden neu, CSS-Animationen starten von vorn, und das Vollbild endet. Die Bibliothek ruft nie `play()` oder `pause()` für dich auf.

Zwei der Reparaturen gelten auch für Browser mit `moveBefore`: die Textauswahl in einem fokussierten `contenteditable`-Editor und Scrollpositionen in Firefox-Versionen, die sie zurücksetzen, etwa 153 ESR.

## Wann ein Verschieben kein einfaches Verschieben ist {#when-a-move-is-not-a-plain-move}

`moveBefore` funktioniert nur, wenn Container und neuer Slot beide im selben Dokument sind. Das erste Erscheinen, das Ausblenden und die Rückkehr daraus verwenden immer `appendChild`. Das Verschieben in ein anderes Dokument wird nicht unterstützt.

Sehr große Inhalte zu verschieben dauert mit jeder Methode, weil der Browser ihr Layout neu berechnet. In unserem Test mit Chromium brauchten etwa 10.000 Elemente rund 90 ms.

## Erstes Rendern {#first-render}

Standardmäßig kann der Inhalt gemountet werden, bevor sein Container auf der Seite ist. Eine im ersten Effekt gemessene Größe kann dann null sein, und `autoFocus` kann fehlschlagen. Mit `mountWhen="connected"` wartest du, bis der Container auf der Seite ist. Siehe [Lebenszyklus und Zuständigkeit](./lifecycle-safety#mount-after-connecting).

## React-Baum und DOM-Baum {#react-tree-and-dom-tree}

Der Inhalt gehört gleichzeitig zu zwei Bäumen:

- **React-Kontext und React-Ereignisse** folgen `Host`. Ein Provider, der nur einen Slot umschließt, erreicht den Inhalt nicht.
- **CSS-Vererbung und native DOM-Ereignisse** folgen dem Slot, in dem der Inhalt tatsächlich liegt.

Gehört der Slot zu einer anderen React-Root, können auch die Event-Handler dieser Root ausgeführt werden. Textauswahl und IME-Eingabe in einem Shadow DOM werden nicht garantiert.

## Hosts und IDs {#hosts-and-ids}

- Verwende einen Host pro Portal. Mehrere Hosts rendern jeweils ihren eigenen Inhalt, teilen sich aber einen gewählten Slot, und Entwicklungs-Builds warnen davor.
- Verwende feste IDs. Der Zustand wird pro ID gespeichert, bis die Seite geschlossen wird. Erzeuge also nicht für jedes Rendern oder jeden Listeneintrag eine neue ID. Wenn es sein muss, gib sie mit [`dispose()`](./lifecycle-safety#dispose) frei.
- Lass das `as`-Tag von Host gleich, solange er gemountet ist. Um es zu ändern, gib Host einen neuen `key`. Das setzt den Inhalt zurück.

## Barrierefreiheit {#accessibility}

- Platziere Slots so, dass die Lesereihenfolge auch nach einem Verschieben sinnvoll bleibt.
- Beim Ausblenden verschwindet das fokussierte Element von der Seite. Setze den Fokus an eine sinnvolle Stelle, etwa auf die Schaltfläche, die den Inhalt ausgeblendet hat.
- Die Bibliothek fügt weder eine Fokusfalle noch ARIA-Rollen hinzu.
