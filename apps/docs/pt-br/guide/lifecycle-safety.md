---
title: Ciclo de vida e responsabilidades
description: Regras para as primeiras medições, Suspense e Activity, destinos manuais e liberação de IDs de portal.
---

# Ciclo de vida e responsabilidades

Você não precisa desta página para movimentos comuns. Leia-a quando medir o conteúdo na primeira renderização, usar Suspense ou Activity, registrar seus próprios elementos do DOM ou criar IDs de portal dinamicamente.

Uma regra explica quase tudo: o React cuida do que está **dentro** do contêiner do Host, e a biblioteca cuida de **onde** o contêiner está.

## Mantenha os Slots vazios {#keep-slots-empty}

Um Slot não aceita `children` nem `dangerouslySetInnerHTML`; ambos são erros de tipo e lançam uma exceção em tempo de execução. O React sobrescreveria o conteúdo do portal ao atualizá-los. Coloque indicadores de carregamento e placeholders ao lado do Slot. Código fora do React também não pode alterar o `textContent` ou o `innerHTML` de um Slot.

## Espere o conteúdo estar na página {#mount-after-connecting}

```tsx
<Panel.Host mountWhen="connected">
  <Editor />
</Panel.Host>
```

Por padrão (`"immediate"`), o conteúdo pode ser montado antes de seu contêiner estar na página. Com `"connected"`, a primeira montagem espera, então medições em um layout effect e `autoFocus` funcionam. Isso afeta apenas a primeira montagem. Movimentos seguintes e ocultar nunca remontam o conteúdo.

- Um conteúdo na página ainda pode medir zero, por exemplo dentro de um pai oculto. Use `ResizeObserver` para mudanças de tamanho posteriores.
- Adicione seus próprios elementos de destino à página antes de registrá-los. A biblioteca observa o documento só até a primeira conexão, e não observa o interior de um Shadow DOM.

## Suspense e Activity {#suspense-and-activity}

O que acontece depende de qual parte está dentro do limite oculto:

| Dentro do limite      | Resultado                                                                          |
| --------------------- | ---------------------------------------------------------------------------------- |
| Host, com o Slot fora | O contêiner permanece em seu Slot. O React oculta o conteúdo e limpa seus efeitos. |
| O Slot selecionado    | O Slot pode cancelar seu registro, o que remove o conteúdo da página.              |

`setSlotKey(null)` e `reset()` também removem o conteúdo da página. Se um iframe não pode ser recarregado, mantenha seu Slot montado e registrado.

`Activity` precisa do React 19.2 ou mais recente. Com o React 19.0 ou 19.1, use a versão 0.4.1 ou mais recente desta biblioteca, que corrige a remoção de um Host oculto.

## Registrando seus próprios elementos {#registering-your-own-elements}

Cada registro é independente, mesmo para o mesmo elemento e a mesma chave. A função de limpeza remove apenas o próprio registro, então uma limpeza antiga nunca remove um registro mais novo. `targets` é um snapshot somente leitura e muda apenas quando um elemento de destino muda.

## Liberando um ID {#dispose}

O estado é guardado por ID até a página ser fechada. Se o seu app cria IDs dinamicamente, libere os que não precisa mais:

```tsx
// After every React owner of this ID has unmounted:
root.unmount()
cleanupManualTarget()
const released = Panel.dispose()
```

- `dispose()` retorna `true` quando o estado se foi, inclusive quando não havia nenhum.
- Retorna `false` e não faz nada enquanto restar um Host, Slot, hook, assinante ou registro manual, mesmo que esteja oculto por Activity.
- Não o chame durante a renderização nem enquanto componentes com o mesmo ID estão sendo montados.
- As ações que você guardou de `usePortal()` lançam uma exceção depois disso. Funções de limpeza antigas não fazem nada. Montar o portal de novo começa com um estado novo.

Para ocultar um portal ainda em uso, chame `reset()`.

## O que não é suportado {#what-is-not-supported}

- **Outros documentos.** O destino precisa estar no mesmo documento que o Host, então janelas de Document Picture-in-Picture e documentos de iframe não funcionam. Os listeners de eventos do React não se moveriam com o conteúdo.
- **O próprio conteúdo.** O destino não pode ser o contêiner do portal nem nada dentro dele.
- **Eventos isolados entre raízes do React.** Se um Slot pertencer a outra raiz, os manipuladores de eventos dessa raiz também podem ser executados.
- **Entrada de texto no Shadow DOM.** A seleção e a entrada por IME não são garantidas ali.

Os dois primeiros casos são verificados antes de qualquer movimento e lançam um erro.
