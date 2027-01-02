// Every language of the site. English is the root; each other key is both the
// folder under apps/docs and the URL prefix.
export interface SiteText {
  label: string
  lang: string
  /** Open Graph uses its own language_TERRITORY form. */
  ogLocale: string
  description: string
  nav: { guide: string; playground: string }
  sidebar: {
    start: string
    introduction: string
    quickStart: string
    preservation: string
    playground: string
    compare: string
    build: string
    videoPlayer: string
    routing: string
    animation: string
    ssr: string
    advanced: string
    webPlatform: string
    troubleshooting: string
    reference: string
    api: string
    migration: string
  }
  outline: string
  previous: string
  next: string
  menu: string
  backToTop: string
  appearance: string
  useLight: string
  useDark: string
  changeLanguage: string
  skipToContent: string
  editPage: string
  lastUpdated: string
  tagline: string
  search: {
    button: string
    details: string
    reset: string
    close: string
    noResults: string
    select: string
    navigate: string
    exit: string
  }
  notFound: { title: string; quote: string; home: string }
}

export const locales = {
  root: {
    label: 'English',
    lang: 'en',
    ogLocale: 'en_US',
    description:
      'Move DOM instances such as a playing video, an iframe, or a canvas without recreating them. React state and effects carry on. A small, typed portal API.',
    nav: { guide: 'Guide', playground: 'Playground' },
    sidebar: {
      start: 'Start here',
      introduction: 'Introduction',
      quickStart: 'Quick start',
      preservation: 'How preservation works',
      playground: 'Interactive playground',
      compare: 'Portals and ViewTransition',
      build: 'Build with it',
      videoPlayer: 'Video player',
      routing: 'Routing',
      animation: 'Animation',
      ssr: 'SSR & hydration',
      advanced: 'Advanced usage',
      webPlatform: 'Browser APIs & alternatives',
      troubleshooting: 'Troubleshooting',
      reference: 'Reference',
      api: 'API',
      migration: 'Migration to 1.0',
    },
    outline: 'On this page',
    previous: 'Previous page',
    next: 'Next page',
    menu: 'Menu',
    backToTop: 'Return to top',
    appearance: 'Appearance',
    useLight: 'Switch to light theme',
    useDark: 'Switch to dark theme',
    changeLanguage: 'Change language',
    skipToContent: 'Skip to content',
    editPage: 'Edit this page',
    lastUpdated: 'Last updated',
    tagline: 'Same DOM. New destination.',
    search: {
      button: 'Search',
      details: 'Display detailed list',
      reset: 'Reset search',
      close: 'Close search',
      noResults: 'No results for',
      select: 'to select',
      navigate: 'to navigate',
      exit: 'to close',
    },
    notFound: {
      title: 'PAGE NOT FOUND',
      quote: 'This page may have moved, or the address may be wrong.',
      home: 'Take me home',
    },
  },
  ko: {
    label: '한국어',
    lang: 'ko-KR',
    ogLocale: 'ko_KR',
    description:
      '재생 중인 영상, iframe, 캔버스 같은 DOM 인스턴스를 다시 만들지 않고 옮기세요. React 상태와 Effect도 그대로 이어지는 타입 안전한 포털.',
    nav: { guide: '가이드', playground: '플레이그라운드' },
    sidebar: {
      start: '시작하기',
      introduction: '소개',
      quickStart: '빠르게 시작하기',
      preservation: '보존 원리',
      playground: '인터랙티브 예제',
      compare: '포털과 ViewTransition 비교',
      build: '실전 가이드',
      videoPlayer: '비디오 플레이어',
      routing: '라우팅',
      animation: '애니메이션',
      ssr: 'SSR과 하이드레이션',
      advanced: '고급 사용법',
      webPlatform: '브라우저 API와 대안',
      troubleshooting: '문제 해결',
      reference: '레퍼런스',
      api: 'API',
      migration: '1.0 마이그레이션',
    },
    outline: '이 페이지에서',
    previous: '이전',
    next: '다음',
    menu: '메뉴',
    backToTop: '맨 위로',
    appearance: '테마',
    useLight: '밝은 테마로 바꾸기',
    useDark: '어두운 테마로 바꾸기',
    changeLanguage: '언어 바꾸기',
    skipToContent: '본문으로 건너뛰기',
    editPage: '이 페이지 수정하기',
    lastUpdated: '마지막 수정',
    tagline: 'DOM은 그대로, 위치만 새롭게.',
    search: {
      button: '문서 검색',
      details: '자세히 보기',
      reset: '검색 초기화',
      close: '검색 닫기',
      noResults: '검색 결과가 없습니다:',
      select: '선택',
      navigate: '이동',
      exit: '닫기',
    },
    notFound: {
      title: '페이지를 찾을 수 없습니다',
      quote: '페이지가 옮겨졌거나 주소가 잘못되었을 수 있습니다.',
      home: '홈으로 가기',
    },
  },
  ja: {
    label: '日本語',
    lang: 'ja',
    ogLocale: 'ja_JP',
    description:
      '再生中の動画、iframe、canvas などの DOM インスタンスを、作り直さずに移動できます。React の state と Effect もそのまま続く、小さくて型安全なポータル API です。',
    nav: { guide: 'ガイド', playground: 'プレイグラウンド' },
    sidebar: {
      start: 'はじめに',
      introduction: '概要',
      quickStart: 'クイックスタート',
      preservation: '状態が保たれる仕組み',
      playground: 'インタラクティブなデモ',
      compare: 'ポータルと ViewTransition の比較',
      build: '実践ガイド',
      videoPlayer: '動画プレーヤー',
      routing: 'ルーティング',
      animation: 'アニメーション',
      ssr: 'SSR とハイドレーション',
      advanced: '高度な使い方',
      webPlatform: 'ブラウザ API と代替手段',
      troubleshooting: 'トラブルシューティング',
      reference: 'リファレンス',
      api: 'API',
      migration: '1.0 への移行',
    },
    outline: 'このページの内容',
    previous: '前のページ',
    next: '次のページ',
    menu: 'メニュー',
    backToTop: 'トップへ戻る',
    appearance: 'テーマ',
    useLight: 'ライトテーマに切り替える',
    useDark: 'ダークテーマに切り替える',
    changeLanguage: '言語を変更',
    skipToContent: '本文へスキップ',
    editPage: 'このページを編集',
    lastUpdated: '最終更新',
    tagline: 'DOM はそのまま、場所だけ新しく。',
    search: {
      button: '検索',
      details: '詳細を表示',
      reset: '検索をリセット',
      close: '検索を閉じる',
      noResults: '見つかりませんでした:',
      select: '選択',
      navigate: '移動',
      exit: '閉じる',
    },
    notFound: {
      title: 'ページが見つかりません',
      quote: 'ページが移動したか、アドレスが間違っている可能性があります。',
      home: 'ホームへ戻る',
    },
  },
  'zh-cn': {
    label: '简体中文',
    lang: 'zh-CN',
    ogLocale: 'zh_CN',
    description:
      '移动正在播放的视频、iframe 或 canvas 等 DOM 实例，而无需重新创建。React 状态和 Effect 也会延续。小巧、类型安全的 Portal API。',
    nav: { guide: '指南', playground: '演练场' },
    sidebar: {
      start: '入门',
      introduction: '简介',
      quickStart: '快速开始',
      preservation: '状态保留的原理',
      playground: '交互式演示',
      compare: '对比 Portal 和 ViewTransition',
      build: '实战指南',
      videoPlayer: '视频播放器',
      routing: '路由',
      animation: '动画',
      ssr: 'SSR 与水合',
      advanced: '高级用法',
      webPlatform: '浏览器 API 与替代方案',
      troubleshooting: '故障排查',
      reference: '参考',
      api: 'API',
      migration: '迁移到 1.0',
    },
    outline: '本页目录',
    previous: '上一页',
    next: '下一页',
    menu: '菜单',
    backToTop: '返回顶部',
    appearance: '主题',
    useLight: '切换到浅色主题',
    useDark: '切换到深色主题',
    changeLanguage: '切换语言',
    skipToContent: '跳到正文',
    editPage: '编辑此页',
    lastUpdated: '最后更新',
    tagline: 'DOM 不变，位置焕新。',
    search: {
      button: '搜索文档',
      details: '显示详细列表',
      reset: '清除搜索',
      close: '关闭搜索',
      noResults: '没有找到结果：',
      select: '选择',
      navigate: '切换',
      exit: '关闭',
    },
    notFound: {
      title: '页面未找到',
      quote: '页面可能已移动，或者地址有误。',
      home: '返回首页',
    },
  },
  'zh-tw': {
    label: '繁體中文',
    lang: 'zh-TW',
    ogLocale: 'zh_TW',
    description:
      '移動正在播放的影片、iframe 或 canvas 等 DOM 實例，而不必重新建立。React 狀態和 Effect 也會延續。小巧、型別安全的 Portal API。',
    nav: { guide: '指南', playground: '試玩' },
    sidebar: {
      start: '入門',
      introduction: '簡介',
      quickStart: '快速開始',
      preservation: '狀態保留的原理',
      playground: '互動式展示',
      compare: '比較 Portal 和 ViewTransition',
      build: '實戰指南',
      videoPlayer: '影片播放器',
      routing: '路由',
      animation: '動畫',
      ssr: 'SSR 與 hydration',
      advanced: '進階用法',
      webPlatform: '瀏覽器 API 與替代方案',
      troubleshooting: '疑難排解',
      reference: '參考',
      api: 'API',
      migration: '遷移到 1.0',
    },
    outline: '本頁目錄',
    previous: '上一頁',
    next: '下一頁',
    menu: '選單',
    backToTop: '回到頂端',
    appearance: '主題',
    useLight: '切換到淺色主題',
    useDark: '切換到深色主題',
    changeLanguage: '切換語言',
    skipToContent: '跳到內文',
    editPage: '編輯此頁',
    lastUpdated: '最後更新',
    tagline: 'DOM 不變，位置煥新。',
    search: {
      button: '搜尋文件',
      details: '顯示詳細清單',
      reset: '清除搜尋',
      close: '關閉搜尋',
      noResults: '找不到結果：',
      select: '選擇',
      navigate: '切換',
      exit: '關閉',
    },
    notFound: {
      title: '找不到頁面',
      quote: '頁面可能已移動，或者網址有誤。',
      home: '回到首頁',
    },
  },
  es: {
    label: 'Español',
    lang: 'es',
    ogLocale: 'es_ES',
    description:
      'Mueve instancias del DOM, como un vídeo en reproducción, un iframe o un canvas, sin volver a crearlas. El estado y los efectos de React continúan. Una API de portales pequeña y tipada.',
    nav: { guide: 'Guía', playground: 'Demo' },
    sidebar: {
      start: 'Primeros pasos',
      introduction: 'Introducción',
      quickStart: 'Inicio rápido',
      preservation: 'Cómo se conserva el estado',
      playground: 'Demo interactiva',
      compare: 'Portales y ViewTransition',
      build: 'Guías prácticas',
      videoPlayer: 'Reproductor de vídeo',
      routing: 'Enrutamiento',
      animation: 'Animación',
      ssr: 'SSR e hidratación',
      advanced: 'Uso avanzado',
      webPlatform: 'APIs del navegador y alternativas',
      troubleshooting: 'Solución de problemas',
      reference: 'Referencia',
      api: 'API',
      migration: 'Migración a 1.0',
    },
    outline: 'En esta página',
    previous: 'Página anterior',
    next: 'Página siguiente',
    menu: 'Menú',
    backToTop: 'Volver arriba',
    appearance: 'Tema',
    useLight: 'Cambiar al tema claro',
    useDark: 'Cambiar al tema oscuro',
    changeLanguage: 'Cambiar idioma',
    skipToContent: 'Ir al contenido',
    editPage: 'Editar esta página',
    lastUpdated: 'Última actualización',
    tagline: 'El mismo DOM. Un nuevo destino.',
    search: {
      button: 'Buscar',
      details: 'Mostrar lista detallada',
      reset: 'Borrar búsqueda',
      close: 'Cerrar búsqueda',
      noResults: 'Sin resultados para',
      select: 'para seleccionar',
      navigate: 'para navegar',
      exit: 'para cerrar',
    },
    notFound: {
      title: 'PÁGINA NO ENCONTRADA',
      quote:
        'Puede que la página se haya movido o que la dirección sea incorrecta.',
      home: 'Ir al inicio',
    },
  },
  fr: {
    label: 'Français',
    lang: 'fr',
    ogLocale: 'fr_FR',
    description:
      'Déplacez des instances DOM, comme une vidéo en cours de lecture, une iframe ou un canvas, sans les recréer. L’état et les effets React se poursuivent. Une petite API de portail typée.',
    nav: { guide: 'Guide', playground: 'Démo' },
    sidebar: {
      start: 'Premiers pas',
      introduction: 'Introduction',
      quickStart: 'Démarrage rapide',
      preservation: 'Comment l’état est conservé',
      playground: 'Démo interactive',
      compare: 'Portails et ViewTransition',
      build: 'Guides pratiques',
      videoPlayer: 'Lecteur vidéo',
      routing: 'Routage',
      animation: 'Animation',
      ssr: 'SSR et hydratation',
      advanced: 'Utilisation avancée',
      webPlatform: 'API du navigateur et alternatives',
      troubleshooting: 'Dépannage',
      reference: 'Référence',
      api: 'API',
      migration: 'Migration vers la 1.0',
    },
    outline: 'Sur cette page',
    previous: 'Page précédente',
    next: 'Page suivante',
    menu: 'Menu',
    backToTop: 'Retour en haut',
    appearance: 'Thème',
    useLight: 'Passer au thème clair',
    useDark: 'Passer au thème sombre',
    changeLanguage: 'Changer de langue',
    skipToContent: 'Aller au contenu',
    editPage: 'Modifier cette page',
    lastUpdated: 'Dernière mise à jour',
    tagline: 'Le même DOM. Une nouvelle destination.',
    search: {
      button: 'Rechercher',
      details: 'Afficher la liste détaillée',
      reset: 'Effacer la recherche',
      close: 'Fermer la recherche',
      noResults: 'Aucun résultat pour',
      select: 'pour sélectionner',
      navigate: 'pour naviguer',
      exit: 'pour fermer',
    },
    notFound: {
      title: 'PAGE INTROUVABLE',
      quote: 'La page a peut-être été déplacée, ou l’adresse est incorrecte.',
      home: 'Retour à l’accueil',
    },
  },
  de: {
    label: 'Deutsch',
    lang: 'de',
    ogLocale: 'de_DE',
    description:
      'Verschiebe DOM-Instanzen wie ein laufendes Video, ein iframe oder ein Canvas, ohne sie neu zu erzeugen. React-State und Effekte laufen weiter. Eine kleine, typisierte Portal-API.',
    nav: { guide: 'Leitfaden', playground: 'Demo' },
    sidebar: {
      start: 'Erste Schritte',
      introduction: 'Einführung',
      quickStart: 'Schnellstart',
      preservation: 'Wie der Zustand erhalten bleibt',
      playground: 'Interaktive Demo',
      compare: 'Portale und ViewTransition',
      build: 'Praxisanleitungen',
      videoPlayer: 'Videoplayer',
      routing: 'Routing',
      animation: 'Animation',
      ssr: 'SSR und Hydration',
      advanced: 'Fortgeschrittene Nutzung',
      webPlatform: 'Browser-APIs und Alternativen',
      troubleshooting: 'Fehlerbehebung',
      reference: 'Referenz',
      api: 'API',
      migration: 'Umstieg auf 1.0',
    },
    outline: 'Auf dieser Seite',
    previous: 'Vorherige Seite',
    next: 'Nächste Seite',
    menu: 'Menü',
    backToTop: 'Nach oben',
    appearance: 'Design',
    useLight: 'Zum hellen Design wechseln',
    useDark: 'Zum dunklen Design wechseln',
    changeLanguage: 'Sprache wechseln',
    skipToContent: 'Zum Inhalt springen',
    editPage: 'Diese Seite bearbeiten',
    lastUpdated: 'Zuletzt aktualisiert',
    tagline: 'Dasselbe DOM. Ein neuer Ort.',
    search: {
      button: 'Suchen',
      details: 'Ausführliche Liste anzeigen',
      reset: 'Suche zurücksetzen',
      close: 'Suche schließen',
      noResults: 'Keine Ergebnisse für',
      select: 'zum Auswählen',
      navigate: 'zum Navigieren',
      exit: 'zum Schließen',
    },
    notFound: {
      title: 'SEITE NICHT GEFUNDEN',
      quote:
        'Die Seite wurde vielleicht verschoben, oder die Adresse stimmt nicht.',
      home: 'Zur Startseite',
    },
  },
  'pt-br': {
    label: 'Português (Brasil)',
    lang: 'pt-BR',
    ogLocale: 'pt_BR',
    description:
      'Mova instâncias do DOM, como um vídeo em reprodução, um iframe ou um canvas, sem recriá-las. O estado e os efeitos do React continuam. Uma API de portal pequena e tipada.',
    nav: { guide: 'Guia', playground: 'Demo' },
    sidebar: {
      start: 'Primeiros passos',
      introduction: 'Introdução',
      quickStart: 'Início rápido',
      preservation: 'Como o estado é preservado',
      playground: 'Demo interativa',
      compare: 'Portais e ViewTransition',
      build: 'Guias práticos',
      videoPlayer: 'Player de vídeo',
      routing: 'Roteamento',
      animation: 'Animação',
      ssr: 'SSR e hidratação',
      advanced: 'Uso avançado',
      webPlatform: 'APIs do navegador e alternativas',
      troubleshooting: 'Solução de problemas',
      reference: 'Referência',
      api: 'API',
      migration: 'Migração para a 1.0',
    },
    outline: 'Nesta página',
    previous: 'Página anterior',
    next: 'Próxima página',
    menu: 'Menu',
    backToTop: 'Voltar ao topo',
    appearance: 'Tema',
    useLight: 'Mudar para o tema claro',
    useDark: 'Mudar para o tema escuro',
    changeLanguage: 'Mudar idioma',
    skipToContent: 'Ir para o conteúdo',
    editPage: 'Editar esta página',
    lastUpdated: 'Última atualização',
    tagline: 'O mesmo DOM. Um novo destino.',
    search: {
      button: 'Buscar',
      details: 'Mostrar lista detalhada',
      reset: 'Limpar busca',
      close: 'Fechar busca',
      noResults: 'Nenhum resultado para',
      select: 'para selecionar',
      navigate: 'para navegar',
      exit: 'para fechar',
    },
    notFound: {
      title: 'PÁGINA NÃO ENCONTRADA',
      quote: 'A página pode ter mudado de lugar, ou o endereço está errado.',
      home: 'Ir para o início',
    },
  },
} satisfies Record<string, SiteText>

export type LocaleKey = keyof typeof locales

/** Split a page path into its language and the path shared by all languages. */
export function splitLocale(relativePath: string): [LocaleKey, string] {
  const folder = relativePath.split('/')[0]
  return folder !== 'root' && folder in locales
    ? [folder as LocaleKey, relativePath.slice(folder.length + 1)]
    : ['root', relativePath]
}

/** Add a language's prefix to a path that starts with a slash. */
export function localePath(key: LocaleKey, path: string) {
  return key === 'root' ? path : `/${key}${path}`
}
