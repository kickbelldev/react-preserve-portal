---
title: Referência da API
description: Tipos, valores padrão e comportamento de createPortal, Host, Slot, usePortal, useSlotKey, setSlotKey e dispose.
---

# Referência da API

Esta página lista todas as opções e o que elas fazem. Se você está chegando agora, comece pelo [início rápido](./guide/quick-start).

## `createPortal({ id, slots, defaultSlot })` {#createportal-id-slots}

```tsx
import { createPortal } from '@charley-kim/react-preserve-portal'

export const Player = createPortal({ id: 'player', slots: ['main', 'mini'] })
// Returns { id, slots, Host, Slot, usePortal, useSlotKey, setSlotKey, dispose }
// Player.Slot's slotKey: 'main' | 'mini'
```

| Opção         | Tipo                                  | Significado                                                                                                                            |
| ------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `id`          | `string`                              | Chave de compartilhamento do estado dentro de uma instância carregada da biblioteca. Use um ID distinto para cada portal independente. |
| `slots`       | `readonly string[]`                   | Chaves de slot permitidas. O TypeScript 5+ infere os literais automaticamente.                                                         |
| `defaultSlot` | Uma chave de slot declarada / nenhuma | Slot selecionado no início. Sem ele, o conteúdo começa oculto. A partir da 0.6.0.                                                      |

Chame uma vez, fora dos componentes. Chamá-lo durante a renderização cria novos tipos de componente e remonta o conteúdo. O TypeScript confere os nomes dos slots; valores em JavaScript puro não são verificados.

### Começar em um slot {#default-slot}

Mostre o conteúdo desde o início, sem chamar `setSlotKey`. A partir da 0.6.0.

```tsx
const Player = createPortal({
  id: 'player',
  slots: ['main', 'mini'],
  defaultSlot: 'main',
})
```

- Vale uma única vez, quando o estado do portal é criado. Montar o Host de novo mantém o slot atual.
- Se você chamar `setSlotKey` antes de montar, esse slot é usado.
- O servidor começa com o mesmo slot, então a hidratação corresponde.
- Com `animate`, essa primeira aparição não tem fade-in.
- Se várias chamadas de `createPortal` compartilham um ID, dê a elas o mesmo `defaultSlot`.

## `Host`

```tsx
<Player.Host>
  <VideoPlayer />
</Player.Host>
```

| Prop        | Tipo / padrão                                | Significado                                                                                                          |
| ----------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `children`  | `ReactNode`                                  | Conteúdo a preservar. Forneça `children` ou `node`.                                                                  |
| `node`      | `ReactNode`                                  | Prop de conteúdo mantida por compatibilidade. Obsoleto; veja [o que usar no lugar](./migration#from-0-6-1-to-0-6-2). |
| `as`        | Tag HTML / `'div'`                           | Tag do contêiner, escolhida na criação. Não a mude enquanto estiver montado.                                         |
| `className` | `string`                                     | Classe do contêiner que envolve o conteúdo. A partir da 0.6.0.                                                       |
| `style`     | `CSSProperties`                              | Estilo inline desse contêiner. A partir da 0.6.0.                                                                    |
| `mountWhen` | `'immediate' \| 'connected'` / `'immediate'` | Monta o conteúdo imediatamente ou espera a primeira conexão ao documento.                                            |
| `animate`   | `boolean \| { duration, easing }` / `false`  | Anima da posição antiga até a nova nas mudanças de slot. Veja [abaixo](#animate).                                    |

`mountWhen="connected"` ajuda quando o conteúdo mede a si mesmo ou usa `autoFocus` na primeira renderização. [Detalhes](./guide/lifecycle-safety#mount-after-connecting).

O Host não aceita outros atributos HTML nem uma ref. Coloque eventos e atributos ARIA no seu conteúdo ou no Slot. No servidor, o Host não renderiza nada.

### Preencher um slot {#fill-slot}

O contêiner do Host fica entre o Slot e o seu conteúdo. Um conteúdo com `height: 100%` precisa que esse contêiner também tenha altura:

```tsx
<Player.Host style={{ height: '100%' }}>
  <video src="/video.mp4" style={{ width: '100%', height: '100%' }} />
</Player.Host>
<Player.Slot slotKey="main" style={{ height: 360 }} />
```

`style` funciona como em qualquer elemento React. Mudá-lo não remonta o conteúdo.

Com `animate`, não defina `transform`, `opacity` nem `clip-path` aqui, porque a animação os utiliza. Defina-os no seu conteúdo.

### Animação de movimento {#animate}

O Host desliza e redimensiona o conteúdo do Slot antigo até o novo. Funciona com qualquer conteúdo e não precisa de outra biblioteca. A partir da 0.5.0.

```tsx
<Player.Host animate>
  <VideoPlayer />
</Player.Host>

// Duration and easing are configurable.
<Player.Host animate={{ duration: 300, easing: 'ease-out' }}>…</Player.Host>
```

| Situação                             | O que você vê                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| Mover para outro Slot                | Move-se por 450 ms, passando um pouco do ponto, `cubic-bezier(.2,.9,.3,1.08)`   |
| Ocultar ou mostrar de novo           | Fade por metade da duração. O fade ao ocultar existe a partir da 0.6.0.         |
| Mover de novo antes de terminar      | Continua de onde o conteúdo está agora                                          |
| Slots de tamanhos diferentes         | Escala por igual até a largura certa, então texto e vídeo não ficam distorcidos |
| O usuário prefere movimento reduzido | Sem animação                                                                    |
| Sair de um pai oculto                | Sem animação                                                                    |

**Durante o fade-out**, o conteúdo permanece na página, mas ignora cliques e o teclado, e perde o foco se o tinha. `slotKey` vira `null` na hora, então o código que pausa um vídeo em `null` não atrasa. Se o próprio Slot selecionado for desmontado, o conteúdo é removido imediatamente.

**Se a altura do conteúdo muda com a largura**, a altura extra é revelada durante o movimento (a partir da 0.6.0). A altura perdida some no início do movimento.

**O conteúdo é pintado por cima da página enquanto se move**, então os elementos que vêm depois no documento não o cobrem pelo caminho. Para escolher o nível você mesmo, defina `zIndex` no `style` do Host. Se o novo Slot estiver dentro de um elemento com `overflow: hidden` ou com seu próprio contexto de empilhamento (como `position: fixed` ou um `z-index`), o conteúdo permanece dentro desse elemento. Use uma [View Transition](./guide/web-platform) se ele precisar atravessar um limite assim.

**Desempenho.** A biblioteca mede uma vez antes e uma vez depois de um movimento, não a cada quadro. A animação altera apenas `transform`, `opacity` e `clip-path`, então não causa recálculo de layout enquanto roda. Sem `animate`, nada é medido.

## `Slot`

```tsx
<Player.Slot
  slotKey="main"
  as="section"
  className="player-area"
  aria-label="Player"
/>
```

| Prop           | Tipo / padrão                       | Significado                                              |
| -------------- | ----------------------------------- | -------------------------------------------------------- |
| `slotKey`      | Uma chave de slot declarada         | Identifica este destino.                                 |
| `as`           | Tag HTML / `'div'`                  | Tag do destino. Use um elemento que possa conter filhos. |
| `ref`          | `Ref` para a tag                    | Recebe o elemento de destino, por exemplo para medição.  |
| Atributos HTML | `HTMLAttributes` específicos da tag | `className`, `id`, eventos, ARIA, atributos data e mais. |

Um Slot deve ficar vazio. `children` e `dangerouslySetInnerHTML` são erros de tipo e lançam uma exceção em tempo de execução. Coloque placeholders ao lado dele.

Para usar um elemento que o React não renderiza, [registre-o você mesmo](#register-an-external-dom-destination).

**Quando dois Slots compartilham uma chave**, o último registrado vence. Quando ele é desmontado, o conteúdo volta ao anterior, então Slots sobrepostos durante uma animação de saída não perdem o conteúdo.

**Avisos de desenvolvimento.** Os builds de desenvolvimento avisam uma vez sobre:

- mais de um Host para um ID
- uma chave de slot que não foi declarada
- um mesmo ID criado com `slots` diferentes
- um Host cujo `as` muda depois da montagem

## `usePortal()`

```tsx
const { slotKey, setSlotKey, targets, registerTarget } = Player.usePortal()
```

| Membro                         | Tipo                                | Comportamento                                                                                                                                                     |
| ------------------------------ | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `slotKey`                      | Chave de slot ou `null`             | Seleção atual; no início, `defaultSlot` ou `null`.                                                                                                                |
| `setSlotKey(key)`              | `(key: SlotKey \| null) => void`    | Seleciona um destino, ou oculta com `null`.                                                                                                                       |
| `returnPath`                   | `string \| null`                    | Metadado opcional para o roteador; no início, `null`. Obsoleto; veja [o que usar no lugar](./migration#from-0-6-1-to-0-6-2).                                      |
| `setReturnPath(path)`          | `(string \| null) => void`          | Define o metadado sem mudar a URL. Obsoleto; veja [o que usar no lugar](./migration#from-0-6-1-to-0-6-2).                                                         |
| `targets`                      | `ReadonlyMap<SlotKey, HTMLElement>` | Snapshot dos destinos registrados. Não o altere.                                                                                                                  |
| `registerTarget(key, element)` | Retorna `() => void`                | Registra um destino manual e retorna uma limpeza que remove apenas esse registro.                                                                                 |
| `unregisterTarget(key)`        | `(key: SlotKey) => void`            | Remove todos os registros de uma chave. Obsoleto; veja [o que usar no lugar](./migration#from-0-6-1-to-0-6-2).                                                    |
| `reset()`                      | `() => void`                        | Oculta o conteúdo e limpa `returnPath`. Mantém os destinos e o estado interno do conteúdo. Obsoleto; veja [o que usar no lugar](./migration#from-0-6-1-to-0-6-2). |

**O conteúdo está na página?** `slotKey` diz apenas o que está selecionado. O Slot pode não existir ou estar oculto. Use `slotKey !== null && targets.has(slotKey)` para verificar se o Slot selecionado está montado.

**Dependências de efeitos.** As funções nunca mudam, e o objeto retornado só muda quando o estado muda. Você pode usar qualquer um como dependência.

**Novas renderizações.** O hook é atualizado a cada mudança neste portal, inclusive o registro de um Slot. Para acompanhar só a seleção, use [`useSlotKey()`](#use-slot-key).

### Registrar um destino externo do DOM {#register-an-external-dom-destination}

Use isto quando o destino for um elemento que o React não renderiza. Para todo o resto, use `Slot`.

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

Retorne a função de limpeza no seu efeito. Ela remove apenas o próprio registro.

O elemento precisa estar no mesmo documento que o Host e fora do contêiner do próprio portal. Caso contrário, o movimento lança um erro antes que algo mude.

## `useSlotKey()` {#use-slot-key}

```tsx
const slotKey = Player.useSlotKey() // 'main' | 'mini' | null
```

Retorna o slot selecionado e só renderiza de novo quando ele muda. A partir da 0.6.0.

Use-o no lugar de `usePortal()` quando um componente só precisa saber qual slot está selecionado. Isso importa em listas em que cada linha monta um Slot, porque `usePortal()` renderiza de novo para cada um. Para também mover o conteúdo, combine-o com [`setSlotKey`](#set-slot-key).

## `setSlotKey(key)` {#set-slot-key}

Move o conteúdo de qualquer lugar, como um callback do roteador ou um atalho de teclado. A partir da 0.6.0.

```tsx
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') Player.setSlotKey('mini')
})
```

- Você pode chamá-lo antes de o Host ou um Slot ser montado.
- Chame-o em eventos ou efeitos, não durante a renderização.
- Não o chame no servidor, onde as requisições compartilham o mesmo estado.
- Ele continua funcionando depois de `dispose()`. A ação de `usePortal()` não.

## `dispose(): boolean`

Libera o estado de um ID que você não usa mais, em apps que criam portais dinamicamente. Mover, ocultar e mudar de rota não precisam disso.

```tsx
// After all React owners of this ID have unmounted:
root.unmount()
cleanupManualTarget()
const released = Player.dispose()
```

Retorna `true` quando o estado se foi e `false` enquanto algo ainda o usa. Veja as regras em [liberando um ID](./guide/lifecycle-safety#dispose).

## Tipos públicos {#public-types}

Importe `CreatePortalOptions`, `HostProps`, `PortalAnimation`, `SlotProps`, `UsePortalReturn` e `TypedPortal` com `import type` a partir da raiz do pacote. Os caminhos internos do store e dos componentes não são API pública.
