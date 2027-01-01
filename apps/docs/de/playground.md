---
title: Interaktive Demo
description: Verschiebe Notiz, Zähler und Video und sieh, welcher Zustand erhalten bleibt und was beim Ausblenden passiert.
---

# Interaktive Demo

Bearbeite die Notiz, klicke auf den Zähler und wähle dann **Zum Miniplayer**. Es ist dieselbe Karte, die wandert, und nichts darin wird zurückgesetzt.

<PortalPlayground />

## Probiere Folgendes {#what-to-try}

- **Verschiebe sie.** Notiz, Zähler und Anzahl der Verschiebungen bleiben erhalten. Die Notiz ist ein einfaches input, die anderen beiden sind React-State.
- **Blende sie aus und hole sie in die Hauptansicht zurück.** Alles ist wieder da. Ausblenden nimmt die Karte nur von der Seite; ihr Inhalt wird nicht gelöscht.
- **Starte das Video und verschiebe es.** Es läuft weiter. Beim Ausblenden pausiert diese Demo das Video selbst. Drücke also auf Abspielen, um fortzufahren.

## Das Etikett oben {#the-label-at-the-top}

Es zeigt, ob dein Browser `moveBefore` unterstützt. Damit bleibt beim Verschieben am meisten erhalten. Ohne diese Methode laden iframes neu. Was in welchem Browser erhalten bleibt, steht unter [Was bleibt erhalten?](./guide/preservation#what-survives)

## Die Animationsschalter {#the-animation-switches}

- **Animation beim Verschieben (FLIP)** ist das eigene [`<Host animate>`](./guide/animation) der Bibliothek. Es funktioniert in jedem Browser.
- **View Transition** ist der Effekt des Browsers und nur dort verfügbar, wo der Browser ihn unterstützt.

Du kannst immer nur eine der beiden einschalten. Um den Zustand zu erhalten, brauchst du keine davon. Wenn dein System reduzierte Bewegung verlangt, sind die Animation und die automatische Wiedergabe aus, und ein laufendes Video wird pausiert.

## In deiner App verwenden {#use-it-in-your-app}

Beginne mit dem [Schnellstart](./guide/quick-start), oder folge der [Video-Anleitung](./guide/video-player) für einen Miniplayer. Den Code dieser Seite findest du in [playground.tsx](https://github.com/kickbelldev/react-preserve-portal/blob/main/apps/docs/.vitepress/theme/playground.tsx).
