import type { LocaleKey } from '../locales'

interface ComparisonMessages {
  ready: string
  same: string
  replaced: string
  note: string
  add: string
  play: string
  move: string
  mounts: string
  time: string
  count: string
  hint: string
  shared: string
  reduced: string
  unsupported: string
}

export const comparisonMessages: Record<LocaleKey, ComparisonMessages> = {
  root: {
    ready: 'Ready',
    same: 'Same DOM node',
    replaced: 'New DOM node',
    note: 'Note',
    add: '+1 to all',
    play: 'Play all',
    move: 'Move all',
    mounts: 'Mounts',
    time: 'Time',
    count: 'Counter',
    hint: 'React 19.3 · Watch the middle card as it moves.',
    shared:
      'React 19.3 · The middle card triggered a shared element transition.',
    reduced: 'Reduced motion is on. The cards move without animation.',
    unsupported:
      'This browser cannot animate the middle card. You can still compare state.',
  },
  ko: {
    ready: '이동 전',
    same: '같은 DOM 유지',
    replaced: '새 DOM 생성',
    note: '메모',
    add: '모두 +1',
    play: '모두 재생',
    move: '함께 이동',
    mounts: '마운트',
    time: '재생 시간',
    count: '카운터',
    hint: 'React 19.3 · 가운데 카드가 이동하는 모습을 보세요.',
    shared: 'React 19.3 · 가운데 카드가 공유 요소 전환으로 이어졌어요.',
    reduced: '동작 줄이기가 켜져 있어 애니메이션 없이 이동합니다.',
    unsupported:
      '이 브라우저에서는 가운데 카드의 전환 애니메이션을 지원하지 않습니다. 상태는 비교할 수 있어요.',
  },
  ja: {
    ready: '移動前',
    same: '同じ DOM',
    replaced: '新しい DOM',
    note: 'メモ',
    add: 'すべて +1',
    play: 'すべて再生',
    move: '一緒に移動',
    mounts: 'マウント',
    time: '再生時間',
    count: 'カウンター',
    hint: 'React 19.3 · 中央のカードの動きに注目してください。',
    shared:
      'React 19.3 · 中央のカードで共有要素のトランジションが実行されました。',
    reduced: '動きを減らす設定のため、アニメーションなしで移動します。',
    unsupported:
      'このブラウザーでは中央のカードのアニメーションを利用できません。状態の比較はできます。',
  },
  'zh-cn': {
    ready: '移动前',
    same: '原 DOM 节点',
    replaced: '新 DOM 节点',
    note: '备注',
    add: '全部 +1',
    play: '全部播放',
    move: '一起移动',
    mounts: '挂载次数',
    time: '播放时间',
    count: '计数器',
    hint: 'React 19.3 · 请观察中间卡片的移动。',
    shared: 'React 19.3 · 中间的卡片触发了共享元素过渡。',
    reduced: '已启用减少动态效果，移动时不播放动画。',
    unsupported: '当前浏览器不支持中间卡片的过渡动画，仍可比较状态。',
  },
  'zh-tw': {
    ready: '移動前',
    same: '原 DOM 節點',
    replaced: '新 DOM 節點',
    note: '備註',
    add: '全部 +1',
    play: '全部播放',
    move: '一起移動',
    mounts: '掛載次數',
    time: '播放時間',
    count: '計數器',
    hint: 'React 19.3 · 請觀察中間卡片的移動。',
    shared: 'React 19.3 · 中間的卡片觸發了共用元素轉場。',
    reduced: '已啟用減少動態效果，移動時不播放動畫。',
    unsupported: '此瀏覽器不支援中間卡片的轉場動畫，仍可比較狀態。',
  },
  es: {
    ready: 'Listo',
    same: 'Mismo DOM',
    replaced: 'Nuevo DOM',
    note: 'Nota',
    add: '+1 a todos',
    play: 'Reproducir todo',
    move: 'Mover todo',
    mounts: 'Montajes',
    time: 'Tiempo',
    count: 'Contador',
    hint: 'React 19.3 · Observa cómo se mueve la tarjeta central.',
    shared:
      'React 19.3 · Se activó la transición de elemento compartido en el centro.',
    reduced:
      'Movimiento reducido activado. Las tarjetas se mueven sin animación.',
    unsupported:
      'Este navegador no anima la tarjeta central. Puedes comparar el estado igualmente.',
  },
  fr: {
    ready: 'Prêt',
    same: 'Même DOM',
    replaced: 'Nouveau DOM',
    note: 'Note',
    add: '+1 partout',
    play: 'Tout lire',
    move: 'Tout déplacer',
    mounts: 'Montages',
    time: 'Temps',
    count: 'Compteur',
    hint: 'React 19.3 · Observez le mouvement de la carte centrale.',
    shared:
      'React 19.3 · La transition entre éléments partagés a eu lieu au centre.',
    reduced:
      'Les animations sont désactivées selon vos préférences de mouvement.',
    unsupported:
      'Ce navigateur ne peut pas animer la carte centrale. Vous pouvez comparer les états.',
  },
  de: {
    ready: 'Bereit',
    same: 'Gleicher DOM-Knoten',
    replaced: 'Neuer DOM-Knoten',
    note: 'Notiz',
    add: 'Alle +1',
    play: 'Alle abspielen',
    move: 'Alle bewegen',
    mounts: 'Mounts',
    time: 'Spielzeit',
    count: 'Zähler',
    hint: 'React 19.3 · Beobachte die Bewegung der mittleren Karte.',
    shared:
      'React 19.3 · Der Übergang zwischen den beiden Elementen in der Mitte wurde ausgelöst.',
    reduced:
      'Reduzierte Bewegung ist aktiv. Die Karten wechseln ohne Animation.',
    unsupported:
      'Dieser Browser kann die mittlere Karte nicht animieren. Du kannst den Zustand trotzdem vergleichen.',
  },
  'pt-br': {
    ready: 'Pronto',
    same: 'Mesmo DOM',
    replaced: 'Novo DOM',
    note: 'Nota',
    add: '+1 para todos',
    play: 'Reproduzir todos',
    move: 'Mover todos',
    mounts: 'Montagens',
    time: 'Tempo',
    count: 'Contador',
    hint: 'React 19.3 · Observe o movimento do cartão central.',
    shared:
      'React 19.3 · A transição de elemento compartilhado foi ativada no centro.',
    reduced:
      'A redução de movimento está ativa. Os cartões se movem sem animação.',
    unsupported:
      'Este navegador não anima o cartão central. Você ainda pode comparar os estados.',
  },
}
