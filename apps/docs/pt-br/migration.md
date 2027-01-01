---
title: Migrando para a 0.7
description: Substitua as APIs removidas na 0.7.0, com notas de migração para versões anteriores.
---

# Migrando para a 0.7

## Da 0.6.x para a 0.7.0 {#from-0-6-x-to-0-7-0}

As cinco partes da API que a 0.6.2 marcou como obsoletas foram removidas. Todo o resto funciona como antes, e os requisitos não mudaram.

| Removido                      | Use no lugar                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Seu próprio estado, como no [guia de rotas](./guide/routing)                                   |
| `unregisterTarget(key)`       | A função de limpeza que [`registerTarget`](./api#register-an-external-dom-destination) retorna |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                 |
| `reset()`                     | `setSlotKey(null)`                                                                             |

O TypeScript aponta cada uso restante. Em JavaScript puro, `<Player.Host node={…} />` não mostra mais nada e não gera erro, então procure por `node=` no seu código.

As seções abaixo descrevem cada versão na época do lançamento. Quando mencionarem essas cinco, use a tabela acima.

## Da 0.6.1 para a 0.6.2 {#from-0-6-1-to-0-6-2}

O comportamento não mudou. As cinco partes da API que a 0.7.0 remove foram marcadas como obsoletas, e os editores as mostram riscadas. [Veja o que usar no lugar](#from-0-6-x-to-0-7-0).

## Da 0.5.x para a 0.6.0 {#from-0-5-x-to-0-6-0}

As chamadas existentes continuam funcionando e os requisitos não mudaram. Se você usa `Host animate`, veja abaixo a mudança ao ocultar.

- [`defaultSlot`](./api#default-slot) substitui o efeito que chama `setSlotKey('main')` depois da montagem. Mantenha o efeito se o primeiro slot depender de props ou da URL.
- [`Host className` e `style`](./api#fill-slot) estilizam o contêiner em volta do seu conteúdo, por exemplo para preencher a altura de um Slot.
- [`Player.setSlotKey()`](./api#set-slot-key) move o conteúdo de fora dos componentes React. [`Player.useSlotKey()`](./api#use-slot-key) lê a seleção sem renderizar de novo por outras mudanças.
- O foco, as posições de rolagem e as seleções do editor são [restaurados depois de um movimento](./guide/preservation#without-movebefore) quando o navegador os descarta. O elemento com foco pode receber outro evento `focus` em navegadores sem `moveBefore`.

**Com `animate`, ocultar agora tem fade-out.** Antes, `setSlotKey(null)` e `reset()` removiam o conteúdo na hora. Agora o conteúdo continua conectado até o fade terminar, por metade da duração configurada. `slotKey` ainda vira `null` imediatamente. Se o seu código ou seus testes esperam que o elemento saia do documento na hora, espere o fade ou não use `animate`. Sem `animate`, ocultar não mudou.

## Da 0.4.x para a 0.5.0 {#from-0-4-x-to-0-5-0}

As factories existentes, `Host node`, `mountWhen`, as ações do hook e `dispose()` continuam suportados. Os requisitos continuam sendo React/React DOM 18 ou mais recente e TypeScript 5 ou mais recente.

- `Host animate` é uma animação de movimento opcional. Vem desligada por padrão; ative com `true` ou `{ duration, easing }`. Respeita a preferência por movimento reduzido.
- `Slot ref` expõe o elemento DOM de destino. Use um tipo de ref que corresponda à tag `as`. React 18 e 19 são suportados.
- O objeto retornado por `usePortal()` agora permanece idêntico até o snapshot do portal mudar.

**A remoção de slots sobrepostos mudou de comportamento.** Quando vários destinos compartilham uma chave, o registro mais novo vence. Removê-lo primeiro agora restaura o registro mais recente entre os que restam. Para ocultar o conteúdo em vez disso, chame explicitamente `setSlotKey(null)` ou `reset()`. `unregisterTarget(key)` ainda limpa todos os registros da chave.

Se `moveBefore` falhar durante um movimento conectado, a biblioteca recorre a `appendChild`. Os nós do DOM e o estado do React permanecem, mas o foco, os iframes e o estado de mídia não são garantidos. Veja a [referência da API](./api) para as novas opções e os valores padrão.

## Da 0.3.x para a 0.4.0 {#from-0-3-x-to-0-4-0}

As chamadas de factory existentes, a prop `node` e as ações do hook continuam suportadas. Esta versão menor, anterior à 1.0, restringe alguns usos inseguros:

- Mantenha os Slots vazios. Coloque `children` e placeholders HTML ao lado deles; `children` e `dangerouslySetInnerHTML` agora falham na verificação de tipos e lançam uma exceção em tempo de execução.
- Trate `targets` como `ReadonlyMap`; use as ações de registro em vez de modificar snapshots.
- Mantenha os destinos no documento do Host e fora do próprio contêiner. Movimentos entre documentos e cíclicos são rejeitados antes de qualquer alteração.

A montagem padrão continua imediata. Escolha `mountWhen="connected"` quando as medições iniciais ou o foco automático exigirem que o conteúdo esteja conectado. Os contêineres do Host agora sobrevivem quando um Suspense/Activity externo os oculta, inclusive na limpeza final no React 18. Ocultar explicitamente, reset e a remoção de Slots ainda desconectam o conteúdo.

`Player.dispose()` libera, opcionalmente, um ID sem uso depois que todos os donos no React e registros manuais se foram. Ele se recusa enquanto restarem donos, inclusive ocultos. Ações guardadas lançam uma exceção depois de uma liberação bem-sucedida; novas montagens usam um novo store. Veja [o guia do ciclo de vida](./guide/lifecycle-safety) e a [referência da API](./api).

## A partir da 0.2.x {#from-0-2-x}

As factories existentes, as chaves de slot, `node` e os métodos do hook continuam disponíveis. Confira os comportamentos e requisitos de tipo a seguir.

### Children em JSX {#jsx-children}

```tsx
// The 0.2.x syntax remains supported.
<Player.Host node={<VideoPlayer />} />

// In 0.3.0, you can also use ordinary JSX children.
<Player.Host><VideoPlayer /></Player.Host>
```

Não forneça `node` e `children` ao mesmo tempo. Os literais dos nomes de slot são inferidos sem `as const`, e as declarações publicadas exigem **TypeScript 5 ou mais recente**.

### `reset()` mantém os destinos {#reset-keeps-destinations}

Antes, `reset()` também limpava os registros de destino. A versão 0.3.0 **oculta o conteúdo e limpa `returnPath`**, mantendo registrados os destinos montados. Você pode selecionar um slot de novo imediatamente.

Se você usava `reset()` para remover registros manuais, chame as funções de limpeza retornadas por `registerTarget()`.

### Limpeza de registros e SSR {#registration-cleanup-and-ssr}

`registerTarget()` agora retorna uma função de limpeza. O código existente pode ignorar o valor retornado, mas retorná-lo em um efeito protege registros mais novos de uma limpeza obsoleta.

O Host não emite conteúdo durante a renderização no servidor e o monta depois da hidratação. Veja o [guia de SSR](./guide/ssr). O contexto e os eventos do React continuam seguindo a árvore React do Host.

### Movimentos e inscrições {#moves-and-subscriptions}

Movimentos conectados usam `moveBefore` nos navegadores que o oferecem, com `appendChild` como alternativa. As inscrições no store são isoladas por ID de portal, o que reduz notificações de portais sem relação.

Veja o [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) para o histórico completo.
