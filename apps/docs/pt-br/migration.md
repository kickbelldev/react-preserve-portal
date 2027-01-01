---
title: Migrando para a 1.0
description: Substitua as APIs removidas na 0.7.0, com notas de migração para versões anteriores.
---

# Migrando para a 1.0

Você pode atualizar direto para a versão mais recente. Leia de cima para baixo até a versão que usa agora; cada seção lista só o que você precisa mudar.

## Da 0.7.x para a 1.0.0 {#from-0-7-x-to-1-0-0}

Não é preciso mudar nada. A API é a mesma da 0.7.0.

## Da 0.6.x para a 0.7.0 {#from-0-6-x-to-0-7-0}

As cinco partes da API que a 0.6.2 marcou como obsoletas foram removidas. Todo o resto funciona como antes, e os requisitos não mudaram.

| Removido                      | Use no lugar                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------- |
| `returnPath`, `setReturnPath` | Seu próprio estado, como no [guia de rotas](./guide/routing)                                   |
| `unregisterTarget(key)`       | A função de limpeza que [`registerTarget`](./api#register-an-external-dom-destination) retorna |
| `<Player.Host node={…} />`    | `<Player.Host>…</Player.Host>`                                                                 |
| `reset()`                     | `setSlotKey(null)`                                                                             |

O TypeScript aponta cada uso restante. Em JavaScript puro, `<Player.Host node={…} />` não mostra mais nada e não gera erro, então procure por `node=` no seu código.

## Da 0.5.x para a 0.6.0 {#from-0-5-x-to-0-6-0}

**Com `animate`, ocultar agora tem fade-out.** Antes, `setSlotKey(null)` removia o conteúdo na hora. Agora o conteúdo continua conectado até o fade terminar, por metade da duração configurada. `slotKey` ainda vira `null` imediatamente. Se o seu código ou seus testes esperam que o elemento saia do documento na hora, espere o fade ou não use `animate`. Sem `animate`, ocultar não mudou.

O elemento com foco pode receber outro evento `focus` em navegadores sem `moveBefore`.

## Da 0.4.x para a 0.5.0 {#from-0-4-x-to-0-5-0}

**A remoção de slots sobrepostos mudou de comportamento.** Quando vários destinos compartilham uma chave, o registro mais novo vence. Removê-lo primeiro agora restaura o registro mais recente entre os que restam. Para ocultar o conteúdo em vez disso, chame explicitamente `setSlotKey(null)`.

## Da 0.3.x para a 0.4.0 {#from-0-3-x-to-0-4-0}

- Mantenha os Slots vazios. Coloque `children` e placeholders HTML ao lado deles; `children` e `dangerouslySetInnerHTML` agora falham na verificação de tipos e lançam uma exceção em tempo de execução.
- Trate `targets` como `ReadonlyMap`; use as ações de registro em vez de modificar snapshots.
- Mantenha os destinos no documento do Host e fora do próprio contêiner. Movimentos entre documentos e cíclicos são rejeitados antes de qualquer alteração.

## A partir da 0.2.x {#from-0-2-x}

- Com TypeScript, você precisa da versão **5 ou mais recente**.
- Se você usava `reset()` para remover registros manuais, chame as funções de limpeza retornadas por `registerTarget()`.
- O Host não emite conteúdo durante a renderização no servidor e o monta depois da hidratação. Veja o [guia de SSR](./guide/ssr).

Veja o [CHANGELOG](https://github.com/kickbelldev/react-preserve-portal/blob/main/packages/react-preserve-portal/CHANGELOG.md) para o histórico completo.
