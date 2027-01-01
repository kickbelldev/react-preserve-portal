---
title: Como o estado é preservado
description: Veja o que sobrevive a um movimento em cada navegador, o que ocultar faz e por quanto tempo o conteúdo vive.
---

# Como o estado é preservado

O `Host` cria um elemento contêiner e sempre renderiza seu conteúdo nele. Selecionar outro Slot move o contêiner. O React continua renderizando no mesmo elemento, então não tem motivo para remontar nada.

## O que é preservado? {#what-survives}

Em um movimento entre dois Slots que estão na página:

|                                                                 | Chrome e Edge 133+, Firefox 144+               | Safari e versões mais antigas                       |
| --------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------- |
| Nós do DOM, estado do React, valores dos campos, canvas e WebGL | Mantidos                                       | Mantidos                                            |
| Foco, posição de rolagem, cursor do editor                      | Mantidos                                       | [Restaurados](#without-movebefore)                  |
| Reprodução de vídeo                                             | Mantida                                        | [Mantida na maioria dos casos](#without-movebefore) |
| Conteúdo de iframes, animações CSS                              | Mantidos                                       | Recomeçam do zero                                   |
| Tela cheia                                                      | Mantida                                        | Termina                                             |
| Texto ainda em composição, como em coreano ou japonês           | Pode ser [duplicado ou dividido](#composition) | Pode ser interrompido                               |

Outras mudanças preservam menos:

| O que acontece                                | Nós do DOM, estado do React, canvas | Foco, reprodução, iframes |
| --------------------------------------------- | ----------------------------------- | ------------------------- |
| Você oculta o conteúdo com `setSlotKey(null)` | Mantidos                            | Podem se perder           |
| O Slot selecionado é removido da página       | Mantidos                            | Podem se perder           |
| O `Host` é desmontado, ou sua `key` muda      | Perdidos                            | Perdidos                  |

**No que você pode confiar.** “Mantido” e “Restaurado” são promessas: testes automáticos as verificam em navegadores reais, e tratamos qualquer quebra como bug. “Na maioria dos casos” e “pode” não são promessas, então preveja esses casos no seu app.

**Uma exceção no Firefox.** As animações CSS recomeçam do zero se o conteúdo tiver ao mesmo tempo um `<iframe>` e o `<style>` que define seus `@keyframes`. No Firefox isso acontece também só com `moveBefore`. Deixe esse `<style>` fora do `Host`.

::: warning Ocultar não é pausar
O conteúdo oculto continua montado. Seus efeitos, timers e inscrições continuam rodando. Para parar um vídeo, chame `pause()` você mesmo.
:::

### Texto em composição {#composition}

Os métodos de entrada de coreano, japonês e chinês formam uma letra com várias teclas. Evite mover um editor enquanto isso acontece.

- **O Chromium** pode deixar letras incompletas em um editor `contenteditable`, como TipTap ou Quill. Ao mover a cada tecla enquanto `안` era digitado, o resultado foi `ㅇ아안`. Um `<input>` comum continuou correto.
- **O Firefox** pode dividir a letra, como em `ㅇㅏㄴ`.
- **O Safari** no macOS e a visualização web de um aplicativo em um iPhone mantiveram o texto correto nos nossos testes com coreano.

Os navegadores fazem o mesmo só com `moveBefore`. Se um movimento puder acontecer enquanto o usuário digita, espere a letra ficar pronta:

```tsx
import { useEffect } from 'react'

let composing = false
let next: 'page' | 'dock' | null = null
let timer = 0

// Use no lugar de Notes.setSlotKey, também para ocultar.
export function moveNotes(slot: 'page' | 'dock' | null) {
  if (composing && slot) {
    next = slot
    return
  }
  stopWaiting() // Ocultar não espera.
  Notes.setSlotKey(slot)
}

function stopWaiting() {
  clearTimeout(timer)
  composing = false
  next = null
}

export function NotesHost() {
  useEffect(() => stopWaiting, []) // Cancela a espera ao desmontar.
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

Mantenha a espera curta. O Firefox pode avisar `compositionend` um pouco antes de a letra chegar, e mover nesse momento faz com que ela se perca.

### Navegadores sem `moveBefore` {#without-movebefore}

Navegadores mais novos têm [`moveBefore`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore), que move um elemento sem reiniciá-lo. A biblioteca o usa sempre que pode. Em dezembro de 2026, o Safari não oferece suporte, então nele a biblioteca insere o contêiner de novo com `appendChild` e depois conserta o que o navegador descartou.

- **O foco** volta ao elemento que o tinha. Esse elemento recebe outro evento `focus`.
- **As posições de rolagem** dentro do conteúdo voltam sem animação, exceto dentro de um Shadow DOM.
- **O vídeo** continua tocando na maioria dos casos. A biblioteca recalcula o layout do conteúdo logo depois do movimento, porque, do contrário, o Safari pode recriar a saída de vídeo e fazer o som pular ou travar por cerca de um segundo. Isso foi testado no Safari para macOS, no simulador do iOS 27.3 e na visualização web de um aplicativo em um iPhone.

Os iframes são recarregados, as animações CSS recomeçam e a tela cheia termina. A biblioteca nunca chama `play()` nem `pause()` por você.

Dois consertos também valem para navegadores que têm `moveBefore`: a seleção de texto em um editor `contenteditable` com foco, e as posições de rolagem em versões do Firefox que as reiniciam, como a 153 ESR.

## Quando um movimento não é um simples movimento {#when-a-move-is-not-a-plain-move}

`moveBefore` só funciona quando o contêiner e o novo Slot estão no mesmo documento. A primeira aparição, ocultar e voltar depois de ocultar sempre usam `appendChild`. Mover para outro documento não é suportado.

Mover conteúdo muito grande leva tempo com qualquer método, porque o navegador recalcula o layout. No nosso teste com Chromium, cerca de 10.000 elementos levaram por volta de 90 ms.

## Árvore do React e árvore do DOM {#react-tree-and-dom-tree}

O conteúdo pertence a duas árvores ao mesmo tempo:

- **O contexto e os eventos do React** seguem o `Host`. Um Provider colocado só em volta de um Slot não alcança o conteúdo.
- **A herança de CSS e os eventos nativos do DOM** seguem o Slot, onde o conteúdo realmente está.

## Acessibilidade {#accessibility}

- Posicione os Slots de modo que a ordem de leitura ainda faça sentido depois de um movimento.
- Ocultar remove da página o elemento com foco. Leve o foco para um lugar útil, como o botão que ocultou o conteúdo.
- A biblioteca não adiciona captura de foco nem papéis ARIA.
