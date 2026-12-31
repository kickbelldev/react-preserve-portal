import type { LocaleKey } from '../locales'
import type { Translation } from './language'

interface PlaygroundStatus {
  loading: string
  failed: string
}

export const playgroundStatus: Record<LocaleKey, PlaygroundStatus> = {
  root: {
    loading: 'Loading the interactive example…',
    failed: 'Could not load the example. Please reload the page.',
  },
  ko: {
    loading: '인터랙티브 예제를 불러오는 중…',
    failed: '예제를 불러오지 못했습니다. 페이지를 새로 고쳐 주세요.',
  },
  ja: {
    loading: 'デモを読み込んでいます…',
    failed: 'デモを読み込めませんでした。ページを再読み込みしてください。',
  },
  'zh-cn': {
    loading: '正在加载交互式演示…',
    failed: '无法加载演示。请刷新页面。',
  },
  'zh-tw': {
    loading: '正在載入互動式展示…',
    failed: '無法載入展示。請重新整理頁面。',
  },
  es: {
    loading: 'Cargando la demo interactiva…',
    failed: 'No se pudo cargar la demo. Recarga la página.',
  },
  fr: {
    loading: 'Chargement de la démo interactive…',
    failed: 'Impossible de charger la démo. Rechargez la page.',
  },
  de: {
    loading: 'Interaktive Demo wird geladen…',
    failed: 'Die Demo konnte nicht geladen werden. Bitte lade die Seite neu.',
  },
  'pt-br': {
    loading: 'Carregando a demo interativa…',
    failed: 'Não foi possível carregar a demo. Recarregue a página.',
  },
}

/** Shown on English pages to readers whose browser prefers another language. */
export const translationOffers: Record<
  Translation,
  { read: string; dismiss: string }
> = {
  ko: { read: '이 페이지를 한국어로 보기', dismiss: '닫기' },
  ja: { read: 'このページを日本語で読む', dismiss: '閉じる' },
  'zh-cn': { read: '阅读此页的简体中文版', dismiss: '关闭' },
  'zh-tw': { read: '閱讀此頁的繁體中文版', dismiss: '關閉' },
  es: { read: 'Leer esta página en español', dismiss: 'Cerrar' },
  fr: { read: 'Lire cette page en français', dismiss: 'Fermer' },
  de: { read: 'Diese Seite auf Deutsch lesen', dismiss: 'Schließen' },
  'pt-br': { read: 'Ler esta página em português', dismiss: 'Fechar' },
}
