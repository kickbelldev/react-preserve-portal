import type { LocaleKey } from '../locales'

interface ComparisonMessages {
  ready: string
  same: string
  replaced: string
  note: string
  add: string
  play: string
  move: string
}

export const comparisonMessages: Record<LocaleKey, ComparisonMessages> = {
  root: {
    ready: 'Ready',
    same: 'Same DOM node',
    replaced: 'New DOM node',
    note: 'Note',
    add: '+1 to both',
    play: 'Play both',
    move: 'Move both',
  },
  ko: {
    ready: '이동 전',
    same: '같은 DOM 유지',
    replaced: '새 DOM 생성',
    note: '메모',
    add: '둘 다 +1',
    play: '둘 다 재생',
    move: '함께 이동',
  },
  ja: {
    ready: '移動前',
    same: '同じ DOM ノード',
    replaced: '新しい DOM ノード',
    note: 'メモ',
    add: '両方に +1',
    play: '両方を再生',
    move: '両方を移動',
  },
  'zh-cn': {
    ready: '移动前',
    same: '原 DOM 节点',
    replaced: '新 DOM 节点',
    note: '备注',
    add: '两边都 +1',
    play: '同时播放',
    move: '同时移动',
  },
  'zh-tw': {
    ready: '移動前',
    same: '原本的 DOM 節點',
    replaced: '新的 DOM 節點',
    note: '備註',
    add: '兩邊都 +1',
    play: '同時播放',
    move: '一起移動',
  },
  es: {
    ready: 'Antes de mover',
    same: 'Mismo nodo DOM',
    replaced: 'Nuevo nodo DOM',
    note: 'Nota',
    add: '+1 en ambos',
    play: 'Reproducir ambos',
    move: 'Mover ambos',
  },
  fr: {
    ready: 'Avant déplacement',
    same: 'Même nœud DOM',
    replaced: 'Nouveau nœud DOM',
    note: 'Note',
    add: '+1 aux deux',
    play: 'Lire les deux',
    move: 'Tout déplacer',
  },
  de: {
    ready: 'Vor dem Wechsel',
    same: 'Gleicher DOM-Knoten',
    replaced: 'Neuer DOM-Knoten',
    note: 'Notiz',
    add: 'Beide +1',
    play: 'Beide abspielen',
    move: 'Beide verschieben',
  },
  'pt-br': {
    ready: 'Antes de mover',
    same: 'Mesmo nó do DOM',
    replaced: 'Novo nó do DOM',
    note: 'Nota',
    add: '+1 nos dois',
    play: 'Reproduzir ambos',
    move: 'Mover ambos',
  },
}
