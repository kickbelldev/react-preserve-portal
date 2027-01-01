---
title: Solução de problemas
description: Corrija conteúdo que não aparece, estado que reinicia, foco perdido e iframes que recarregam.
---

# Solução de problemas

## Nada aparece {#nothing-appears}

Verifique nesta ordem:

1. **Há um slot selecionado?** Sem [`defaultSlot`](../api#default-slot), o conteúdo fica oculto até você chamar `setSlotKey('main')`.
2. **Há um Slot montado com essa chave?** Você pode selecionar um slot antes de ele existir, mas o conteúdo só aparece quando ele existir.
3. **O Slot está visível?** Procure `display: none` ou tamanho zero no Slot e em seus pais.

Isto mostra qual é o caso:

```tsx
const { slotKey, targets } = Player.usePortal()
const target = slotKey === null ? undefined : targets.get(slotKey)
// slotKey is null: nothing is selected.
// target is undefined: no Slot is registered for that key.
// target.isConnected is false: the Slot is not on the page.
```

Não arraste o contêiner do portal nas ferramentas de desenvolvedor. A biblioteca não percebe, e seu estado deixa de corresponder à página.

## O estado reinicia quando o conteúdo se move {#state-resets-when-the-content-moves}

Algo está remontando o conteúdo. Causas comuns:

- `createPortal()` é chamado dentro de um componente. Leve-o para fora.
- O Host é renderizado condicionalmente, ou sua `key` muda.
- O tipo de componente ou a `key` do próprio conteúdo muda.
- O roteador substitui o layout que contém o Host.

Em desenvolvimento, o Strict Mode executa os efeitos uma vez a mais. Isso não é uma remontagem. Para ter certeza, veja se um input não controlado mantém o texto.

## Um iframe recarrega ou o foco se perde {#an-iframe-reloads-or-focus-is-lost}

Os iframes só mantêm a página quando tudo isto é verdade:

- o navegador oferece `moveBefore` (o Safari não)
- os dois Slots estão na página no momento do movimento
- o conteúdo não é ocultado no meio do caminho

Portanto, mantenha os dois Slots montados e não remova o antigo primeiro. Desde a 0.6.0, o foco [também é restaurado no Safari](./preservation#without-movebefore), mas os iframes ainda recarregam nele.

## Um vídeo ou timer continua rodando enquanto está oculto {#a-video-or-timer-keeps-running-while-hidden}

Ocultar não desmonta o conteúdo. Pare o trabalho você mesmo quando `slotKey` virar `null`. O [guia de vídeo](./video-player) tem um exemplo completo.

Um slot também pode estar selecionado sem que seu Slot esteja visível, então `slotKey !== null` não significa que as pessoas conseguem ver o conteúdo.

## Mostrar o conteúdo de novo depois de ocultar {#showing-content-again-after-reset}

Chame `setSlotKey('main')`. Os Slots continuam registrados depois de `setSlotKey(null)`.

`setSlotKey(null)` não limpa o estado dentro do seu conteúdo. Para isso, adicione ao conteúdo uma ação de reinício ou mude sua `key`.

## O conteúdo aparece no Slot errado {#content-appears-in-the-wrong-slot}

Verifique se dois Slots montados usam o mesmo ID de portal e a mesma chave. O último registrado vence. Quando ele é desmontado, o conteúdo volta ao anterior. Os builds de desenvolvimento avisam sobre chaves não declaradas e sobre vários Hosts com um mesmo ID.

Se você registra elementos por conta própria, use [a função de limpeza que `registerTarget` retorna](../api#register-an-external-dom-destination) e nunca altere o mapa `targets` diretamente.

## Os controles não batem com o estado do vídeo {#playback-controls-disagree-with-the-video}

- Obtenha o estado dos eventos `play`, `pause` e `ended` do vídeo. Não inverta um booleano no clique.
- Trate a promise que `play()` retorna. Regras de reprodução automática, uma nova fonte ou um erro de rede podem rejeitá-la.
- Pause antes de fechar o player. O navegador pode pausar um vídeo oculto por conta própria.
- Ignore o resultado de uma chamada antiga a `play()` depois que a fonte mudar.

O [guia de vídeo](./video-player) evita quase tudo isso usando os controles do próprio navegador.

## Erros de tipo de CommonJS com NodeNext {#commonjs-type-errors-with-nodenext}

Atualize para a 0.4.1 ou mais recente. A versão 0.4.0 trazia o formato de declaração errado para `require`. Veja as [notas de migração](../migration).

## Relate um bug {#report-a-bug}

Abra uma [issue no GitHub](https://github.com/kickbelldev/react-preserve-portal/issues) com:

- as versões da biblioteca, do React e do navegador
- um código que reproduza o problema
- quais Host e Slots estão montados antes e depois do movimento

Não inclua dados privados nem credenciais.
