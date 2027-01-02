import type { LocaleKey } from '../locales'

interface HomeComparisonMessages {
  run: string
  playing: string
  again: string
  hint: string
  verdict: string
  kept: string
  reset: string
  empty: string
  note: string
}

export const homeComparisonMessages: Record<LocaleKey, HomeComparisonMessages> =
  {
    root: {
      run: 'Play and move',
      playing: 'Playing…',
      again: 'Run it again',
      hint: 'One click plays all three cards, then moves them between A and B.',
      verdict:
        'React made two new cards, so their values started over. Preserve Portal moved the same card.',
      kept: 'Kept',
      reset: 'Reset',
      empty: 'Empty',
      note: 'Buy milk',
    },
    ko: {
      run: '재생하고 옮기기',
      playing: '재생 중…',
      again: '다시 해 보기',
      hint: '한 번 누르면 카드 세 개를 재생한 뒤 A와 B 사이에서 옮깁니다.',
      verdict:
        '앞의 두 카드는 새로 만들어져 값이 초기화됐습니다. Preserve Portal은 쓰던 카드를 그대로 옮겼습니다.',
      kept: '유지됨',
      reset: '초기화됨',
      empty: '비어 있음',
      note: '우유 사기',
    },
    ja: {
      run: '再生して移動',
      playing: '再生中…',
      again: 'もう一度試す',
      hint: '1 回押すと、3 枚のカードを再生してから A と B の間で移します。',
      verdict:
        '最初の 2 枚は新しく作られ、値がリセットされました。Preserve Portal は同じカードを移しました。',
      kept: '保持',
      reset: 'リセット',
      empty: '空',
      note: '牛乳',
    },
    'zh-cn': {
      run: '播放并移动',
      playing: '播放中…',
      again: '再试一次',
      hint: '点击一次，三张卡片会先播放，然后在 A 和 B 之间移动。',
      verdict:
        '前两张卡片是重新创建的，所以值被重置了。Preserve Portal 移动的是原来那张卡片。',
      kept: '已保留',
      reset: '已重置',
      empty: '空',
      note: '买牛奶',
    },
    'zh-tw': {
      run: '播放並移動',
      playing: '播放中…',
      again: '再試一次',
      hint: '點選一次，三張卡片會先播放，然後在 A 和 B 之間移動。',
      verdict:
        '前兩張卡片是重新建立的，所以值被重置了。Preserve Portal 移動的是原來那張卡片。',
      kept: '已保留',
      reset: '已重置',
      empty: '空',
      note: '買牛奶',
    },
    es: {
      run: 'Reproducir y mover',
      playing: 'Reproduciendo…',
      again: 'Repetir',
      hint: 'Con un clic, las tres tarjetas se reproducen y luego se mueven entre A y B.',
      verdict:
        'React creó dos tarjetas nuevas y sus valores se reiniciaron. Preserve Portal movió la misma tarjeta.',
      kept: 'Conservado',
      reset: 'Reiniciado',
      empty: 'Vacío',
      note: 'Leche',
    },
    fr: {
      run: 'Lire et déplacer',
      playing: 'Lecture…',
      again: 'Recommencer',
      hint: 'En un clic, les trois cartes sont lues, puis déplacées entre A et B.',
      verdict:
        'React a créé deux nouvelles cartes, et leurs valeurs ont été réinitialisées. Preserve Portal a déplacé la même carte.',
      kept: 'Conservé',
      reset: 'Perdu',
      empty: 'Vide',
      note: 'Du lait',
    },
    de: {
      run: 'Abspielen und bewegen',
      playing: 'Wird abgespielt…',
      again: 'Noch einmal',
      hint: 'Ein Klick spielt alle drei Karten ab und bewegt sie dann zwischen A und B.',
      verdict:
        'React hat zwei neue Karten erstellt, deshalb wurden ihre Werte zurückgesetzt. Preserve Portal hat dieselbe Karte bewegt.',
      kept: 'Erhalten',
      reset: 'Verloren',
      empty: 'Leer',
      note: 'Milch',
    },
    'pt-br': {
      run: 'Reproduzir e mover',
      playing: 'Reproduzindo…',
      again: 'Repetir',
      hint: 'Com um clique, os três cartões são reproduzidos e depois movidos entre A e B.',
      verdict:
        'O React criou dois cartões novos, e os valores deles foram reiniciados. O Preserve Portal moveu o mesmo cartão.',
      kept: 'Mantido',
      reset: 'Reiniciado',
      empty: 'Vazio',
      note: 'Leite',
    },
  }
