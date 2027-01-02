import type { LocaleKey } from '../locales'

interface HomeComparisonMessages {
  run: string
  playing: string
  again: string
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
      kept: 'Kept',
      reset: 'Reset',
      empty: 'Empty',
      note: 'Buy milk',
    },
    ko: {
      run: '재생하고 옮기기',
      playing: '재생 중…',
      again: '다시 해 보기',
      kept: '그대로',
      reset: '처음부터',
      empty: '비어 있음',
      note: '우유 사기',
    },
    ja: {
      run: '再生して移動',
      playing: '再生中…',
      again: 'もう一度試す',
      kept: '保持',
      reset: 'リセット',
      empty: '空',
      note: '牛乳',
    },
    'zh-cn': {
      run: '播放并移动',
      playing: '播放中…',
      again: '再试一次',
      kept: '已保留',
      reset: '已重置',
      empty: '空',
      note: '买牛奶',
    },
    'zh-tw': {
      run: '播放並移動',
      playing: '播放中…',
      again: '再試一次',
      kept: '已保留',
      reset: '已重置',
      empty: '空',
      note: '買牛奶',
    },
    es: {
      run: 'Reproducir y mover',
      playing: 'Reproduciendo…',
      again: 'Repetir',
      kept: 'Conservado',
      reset: 'Reiniciado',
      empty: 'Vacío',
      note: 'Leche',
    },
    fr: {
      run: 'Lire et déplacer',
      playing: 'Lecture…',
      again: 'Recommencer',
      kept: 'Conservé',
      reset: 'Perdu',
      empty: 'Vide',
      note: 'Du lait',
    },
    de: {
      run: 'Abspielen und bewegen',
      playing: 'Wird abgespielt…',
      again: 'Noch einmal',
      kept: 'Erhalten',
      reset: 'Verloren',
      empty: 'Leer',
      note: 'Milch',
    },
    'pt-br': {
      run: 'Reproduzir e mover',
      playing: 'Reproduzindo…',
      again: 'Repetir',
      kept: 'Mantido',
      reset: 'Reiniciado',
      empty: 'Vazio',
      note: 'Leite',
    },
  }
