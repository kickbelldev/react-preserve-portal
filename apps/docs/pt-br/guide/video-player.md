---
title: Player de vídeo
description: Compartilhe um único elemento video entre um player completo e um miniplayer, com pausa explícita ao fechar.
---

# Player de vídeo

Coloque um `<video>` no Host e um Slot para a visão completa e outro para o miniplayer. A biblioteca move o player. Reproduzir, pausar e fechar continuam por sua conta.

## Um exemplo completo {#a-complete-example}

[Instale o pacote](./quick-start) e coloque um vídeo em `/video.mp4`, ou troque `src` pela sua própria URL. Em um app Vite, esse arquivo é `public/video.mp4`.

Reproduza o vídeo e clique em **Show in mini**.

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

## Mantenha os dois Slots montados {#keep-both-slots-mounted}

O miniplayer usa `hidden`, que o oculta sem remover seu Slot da página. O Slot principal também permanece. Um movimento entre dois Slots que estão na página é o que mais preserva, inclusive a reprodução.

`mountWhen="connected"` espera o primeiro Slot estar na página antes de montar o vídeo. Não afeta os movimentos seguintes.

## Fechar e reabrir {#closing-and-reopening}

**Close player** chama `setSlotKey(null)`, que oculta o vídeo. O componente `Video` vê `slotKey === null` e pausa. **Show in main** traz de volta o mesmo vídeo na mesma posição, e quem assiste aperta Reproduzir para continuar.

A biblioteca nunca pausa por você. Sem esse efeito, o som de um vídeo fechado poderia continuar.

## Se você criar seus próprios controles {#if-you-build-your-own-controls}

Use os eventos `play`, `pause` e `ended` do vídeo como fonte da verdade e trate a rejeição de `play()`. Veja [solução de problemas](./troubleshooting#playback-controls-disagree-with-the-video).

## O que esperar {#what-to-expect}

- **Mover** mantém o vídeo tocando. Navegadores mais antigos ainda podem interrompê-lo, então deixe sempre um jeito de apertar Reproduzir. Veja [o que é preservado](./preservation#what-survives).
- **Ocultar** pode interromper a reprodução.
- **Mudar `src`** carrega outro vídeo, mesmo no mesmo elemento.

Experimente a [demo](../playground) ou siga para o [roteamento](./routing) para escolher o slot a partir da URL.
