---
title: Wie der Zustand erhalten bleibt
description: Sieh, was ein Verschieben in welchem Browser übersteht, was das Ausblenden bewirkt und wie lange der Inhalt lebt.
---

# Wie der Zustand erhalten bleibt

`Host` erzeugt ein Container-Element und rendert deinen Inhalt immer dort hinein. Wählst du einen anderen Slot, wandert der Container. React rendert weiter in dasselbe Element und hat daher keinen Grund, etwas neu zu mounten.

## Was bleibt erhalten? {#what-survives}

Beim Verschieben zwischen zwei Slots, die beide auf der Seite sind:

|                                                                         | Chrome und Edge 133+, Firefox 144+                    | Safari und ältere Versionen                         |
| ----------------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------- |
| DOM-Knoten, React-State, Eingabewerte, Canvas und WebGL                 | Bleiben                                               | Bleiben                                             |
| Fokus, Scrollposition, Editor-Cursor                                    | Bleiben                                               | [Werden wiederhergestellt](#without-movebefore)     |
| Videowiedergabe                                                         | Bleibt                                                | [Bleibt in den meisten Fällen](#without-movebefore) |
| Inhalt von iframes, CSS-Animationen                                     | Bleiben                                               | Beginnen von vorn                                   |
| Vollbild                                                                | Bleibt                                                | Endet                                               |
| Text, der noch zusammengesetzt wird, etwa auf Koreanisch oder Japanisch | Kann [doppelt oder getrennt](#composition) erscheinen | Kann abbrechen                                      |

Bei anderen Änderungen bleibt weniger erhalten:

| Was passiert                                      | DOM-Knoten, React-State, Canvas | Fokus, Wiedergabe, iframes |
| ------------------------------------------------- | ------------------------------- | -------------------------- |
| Du blendest den Inhalt mit `setSlotKey(null)` aus | Bleiben                         | Können verloren gehen      |
| Der gewählte Slot wird von der Seite entfernt     | Bleiben                         | Können verloren gehen      |
| `Host` wird entfernt, oder sein `key` ändert sich | Gehen verloren                  | Gehen verloren             |

**Worauf du dich verlassen kannst.** „Bleibt“ und „Wird wiederhergestellt“ sind Zusagen: Automatische Tests prüfen sie in echten Browsern, und wenn etwas davon nicht mehr stimmt, behandeln wir es als Fehler. „In den meisten Fällen“ und „kann“ sind keine Zusagen. Sieh diese Fälle in deiner App vor.

**Eine Ausnahme in Firefox.** CSS-Animationen beginnen von vorn, wenn der Inhalt sowohl ein `<iframe>` als auch das `<style>` mit ihren `@keyframes` enthält. Das passiert in Firefox auch mit `moveBefore` allein. Lass dieses `<style>` außerhalb von `Host`.

::: warning Ausblenden ist nicht Pausieren
Ausgeblendeter Inhalt bleibt gemountet. Seine Effekte, Timer und Abonnements laufen weiter. Um ein Video anzuhalten, rufe selbst `pause()` auf.
:::

### Text in Komposition {#composition}

Eingabemethoden für Koreanisch, Japanisch und Chinesisch bilden ein Zeichen aus mehreren Tastendrücken. Verschieben Sie einen Editor in dieser Zeit möglichst nicht.

- **Chromium** kann unfertige Zeichen in einem `contenteditable`-Editor wie TipTap oder Quill zurücklassen. Beim Verschieben nach jeder Taste wurde aus `안` der Text `ㅇ아안`. Ein einfaches `<input>` blieb korrekt.
- **Firefox** kann das Zeichen trennen, etwa in `ㅇㅏㄴ`.
- **Safari** unter macOS und die Web-Ansicht einer App auf einem iPhone behielten den Text in unseren Tests mit Koreanisch korrekt bei.

Die Browser verhalten sich auch mit `moveBefore` allein so. Wenn ein Verschieben während der Eingabe vorkommen kann, warten Sie, bis das Zeichen fertig ist:

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// Anstelle von Notes.setSlotKey verwenden, auch zum Ausblenden.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // Ausblenden wartet nicht.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // Beim Unmount das Warten abbrechen.
  return (
    <Notes.Host>
      <div
        onCompositionStart={() => {
          clearTimeout(timer)
          composing = true
        }}
        onCompositionEnd={() => {
          clearTimeout(timer)
          timer = window.setTimeout(() => {
            composing = false
            if (next) moveNotes(next)
          }, 100)
        }}
      >
        <Editor />
      </div>
    </Notes.Host>
  )
}
```

Behalten Sie die kurze Wartezeit bei. Firefox kann `compositionend` etwas früher melden, als das Zeichen ankommt, und ein Verschieben in diesem Moment verliert es.

### Browser ohne `moveBefore` {#without-movebefore}

Neuere Browser haben [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore), das ein Element verschiebt, ohne es zurückzusetzen. Die Bibliothek verwendet es, wann immer es geht. Safari unterstützt es Stand Dezember 2026 nicht. Dort fügt die Bibliothek den Container mit `appendChild` neu ein und repariert danach, was der Browser verworfen hat.

- **Der Fokus** kehrt zu dem Element zurück, das ihn hatte. Dieses Element erhält ein weiteres `focus`-Ereignis.
- **Scrollpositionen** im Inhalt kommen ohne Scroll-Animation zurück, außer in einem Shadow DOM.
- **Videos** laufen in den meisten Fällen weiter. Die Bibliothek berechnet das Layout des Inhalts direkt nach dem Verschieben, weil Safari sonst die Videoausgabe neu aufbauen und der Ton springen oder etwa eine Sekunde stocken kann. Getestet wurde das in Safari unter macOS, im Simulator von iOS 27.3 und in der Web-Ansicht einer App auf einem iPhone.

iframes laden neu, CSS-Animationen starten von vorn, und das Vollbild endet. Die Bibliothek ruft nie `play()` oder `pause()` für dich auf.

Zwei der Reparaturen gelten auch für Browser mit `moveBefore`: die Textauswahl in einem fokussierten `contenteditable`-Editor und Scrollpositionen in Firefox-Versionen, die sie zurücksetzen, etwa 153 ESR.

## Wann ein Verschieben kein einfaches Verschieben ist {#when-a-move-is-not-a-plain-move}

`moveBefore` funktioniert nur, wenn Container und neuer Slot beide im selben Dokument sind. Das erste Erscheinen, das Ausblenden und die Rückkehr daraus verwenden immer `appendChild`. Das Verschieben in ein anderes Dokument wird nicht unterstützt.

Sehr große Inhalte zu verschieben dauert mit jeder Methode, weil der Browser ihr Layout neu berechnet. In unserem Test mit Chromium brauchten etwa 10.000 Elemente rund 90 ms.

## React-Baum und DOM-Baum {#react-tree-and-dom-tree}

Der Inhalt gehört gleichzeitig zu zwei Bäumen:

- **React-Kontext und React-Ereignisse** folgen `Host`. Ein Provider, der nur einen Slot umschließt, erreicht den Inhalt nicht.
- **CSS-Vererbung und native DOM-Ereignisse** folgen dem Slot, in dem der Inhalt tatsächlich liegt.

## Barrierefreiheit {#accessibility}

- Platziere Slots so, dass die Lesereihenfolge auch nach einem Verschieben sinnvoll bleibt.
- Beim Ausblenden verschwindet das fokussierte Element von der Seite. Setze den Fokus an eine sinnvolle Stelle, etwa auf die Schaltfläche, die den Inhalt ausgeblendet hat.
- Die Bibliothek fügt weder eine Fokusfalle noch ARIA-Rollen hinzu.
