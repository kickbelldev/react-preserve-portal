---
title: Lecteur vidéo
description: Partagez un seul élément video entre un lecteur complet et un mini-lecteur, avec une pause explicite à la fermeture.
---

# Lecteur vidéo

Placez une `<video>` dans Host, puis un Slot pour la vue complète et un autre pour le mini-lecteur. La bibliothèque déplace le lecteur. La lecture, la pause et la fermeture restent entre vos mains.

## Un exemple complet {#a-complete-example}

[Installez le paquet](./quick-start), puis placez une vidéo à l’adresse `/video.mp4` ou remplacez `src` par votre propre URL. Dans une application Vite, ce fichier est `public/video.mp4`.

Lancez la vidéo, puis cliquez sur **Show in mini**.

```tsx [App.tsx]
import { useEffect, useRef } from 'react'
import { createPortal } from '@charley-kim/react-preserve-portal'

const Player = createPortal({
  id: 'video-player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})

function Video({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const slotKey = Player.useSlotKey()

  useEffect(() => {
    if (slotKey === null) video.current?.pause()
  }, [slotKey])

  return (
    <video
      ref={video}
      src={src}
      controls
      playsInline
      preload="metadata"
      aria-label="Example video"
      style={{ display: 'block', width: '100%' }}
    />
  )
}

export default function App() {
  const { slotKey, setSlotKey } = Player.usePortal()

  return (
    <main>
      <Player.Host mountWhen="connected">
        <Video src="/video.mp4" />
      </Player.Host>

      <h1>Watch</h1>
      <Player.Slot slotKey="main" style={{ maxWidth: 720, minHeight: 180 }} />
      <button onClick={() => setSlotKey('main')}>Show in main</button>
      <button onClick={() => setSlotKey('mini')}>Show in mini</button>

      <aside
        hidden={slotKey !== 'mini'}
        aria-label="Mini player"
        style={{
          position: 'fixed',
          right: 16,
          bottom: 16,
          width: 'min(320px, 90vw)',
        }}
      >
        <Player.Slot slotKey="mini" />
        <button onClick={() => setSlotKey('main')}>Return to main</button>
        <button onClick={() => setSlotKey(null)}>Close player</button>
      </aside>
    </main>
  )
}
```

## Gardez les deux Slots montés {#keep-both-slots-mounted}

Le mini-lecteur utilise `hidden`, qui le masque sans retirer son Slot de la page. Le Slot principal reste lui aussi. C’est un déplacement entre deux Slots présents dans la page qui conserve le plus de choses, y compris la lecture.

`mountWhen="connected"` attend que le premier Slot soit dans la page avant de monter la vidéo. Il n’a aucun effet sur les déplacements suivants.

## Fermer et rouvrir {#closing-and-reopening}

**Close player** appelle `setSlotKey(null)`, qui masque la vidéo. Le composant `Video` voit `slotKey === null` et met en pause. **Show in main** ramène la même vidéo à la même position, et l’utilisateur appuie sur Lire pour continuer.

La bibliothèque ne met jamais en pause à votre place. Sans cet effet, le son d’une vidéo fermée pourrait continuer.

## Si vous créez vos propres commandes {#if-you-build-your-own-controls}

Prenez les événements `play`, `pause` et `ended` de la vidéo comme source de vérité, et gérez le rejet de `play()`. Voyez le [dépannage](./troubleshooting#playback-controls-disagree-with-the-video).

## À quoi s’attendre {#what-to-expect}

- **Déplacer** ne coupe pas la lecture. Les navigateurs plus anciens peuvent encore l’interrompre : laissez toujours un moyen d’appuyer sur Lire. Voyez [ce qui est conservé](./preservation#what-survives).
- **Masquer** peut interrompre la lecture.
- **Changer `src`** charge une autre vidéo, même dans le même élément.

Essayez la [démo](../playground), ou continuez avec le [routage](./routing) pour choisir le slot à partir de l’URL.
