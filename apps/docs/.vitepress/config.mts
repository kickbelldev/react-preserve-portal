import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type DefaultTheme, type HeadConfig } from 'vitepress'
import { version } from '../../../packages/react-preserve-portal/package.json'
import { analyticsHead } from './analytics'
import { writeLegacyEnglishPages } from './legacy-urls'
import { localePath, locales, splitLocale, type LocaleKey } from './locales'

const base = '/react-preserve-portal/'
const origin = 'https://kickbelldev.github.io'

const npm = 'https://www.npmjs.com/package/@charley-kim/react-preserve-portal'
const editPattern =
  'https://github.com/kickbelldev/react-preserve-portal/edit/main/apps/docs/:path'
const localeKeys = Object.keys(locales) as LocaleKey[]

const pageUrl = (page: string) =>
  origin +
  base +
  page.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')

function sidebar(key: LocaleKey): DefaultTheme.SidebarItem[] {
  const text = locales[key].sidebar
  const item = (title: string, path: string) => ({
    text: title,
    link: localePath(key, path),
  })
  return [
    {
      text: text.start,
      items: [
        item(text.introduction, '/guide/introduction'),
        item(text.quickStart, '/guide/quick-start'),
        item(text.preservation, '/guide/preservation'),
        item(text.playground, '/playground'),
        item(text.compare, '/compare'),
      ],
    },
    {
      text: text.build,
      items: [
        item(text.videoPlayer, '/guide/video-player'),
        item(text.routing, '/guide/routing'),
        item(text.animation, '/guide/animation'),
        item(text.ssr, '/guide/ssr'),
        item(text.advanced, '/guide/lifecycle-safety'),
        item(text.webPlatform, '/guide/web-platform'),
        item(text.troubleshooting, '/guide/troubleshooting'),
      ],
    },
    {
      text: text.reference,
      items: [item(text.api, '/api'), item(text.migration, '/migration')],
    },
  ]
}

function themeConfig(key: LocaleKey): DefaultTheme.Config {
  const text = locales[key]
  return {
    nav: [
      { text: text.nav.guide, link: localePath(key, '/guide/introduction') },
      { text: text.sidebar.api, link: localePath(key, '/api') },
      { text: text.nav.playground, link: localePath(key, '/playground') },
      { text: `v${version}`, link: npm },
    ],
    sidebar: sidebar(key),
    outline: { label: text.outline, level: [2, 3] },
    docFooter: { prev: text.previous, next: text.next },
    sidebarMenuLabel: text.menu,
    returnToTopLabel: text.backToTop,
    darkModeSwitchLabel: text.appearance,
    lightModeSwitchTitle: text.useLight,
    darkModeSwitchTitle: text.useDark,
    langMenuLabel: text.changeLanguage,
    skipToContentLabel: text.skipToContent,
    editLink: { pattern: editPattern, text: text.editPage },
    lastUpdated: { text: text.lastUpdated },
    footer: {
      message: text.tagline,
      copyright: 'MIT License · React Preserve Portal',
    },
    notFound: {
      title: text.notFound.title,
      quote: text.notFound.quote,
      linkLabel: text.notFound.home,
      linkText: text.notFound.home,
    },
  }
}

function searchText(key: LocaleKey): Partial<DefaultTheme.LocalSearchOptions> {
  const text = locales[key].search
  return {
    translations: {
      button: { buttonText: text.button, buttonAriaLabel: text.button },
      modal: {
        displayDetails: text.details,
        resetButtonTitle: text.reset,
        backButtonTitle: text.close,
        noResultsText: text.noResults,
        footer: {
          selectText: text.select,
          navigateText: text.navigate,
          closeText: text.exit,
        },
      },
    },
  }
}

const forEachLocale = <T,>(value: (key: LocaleKey) => T) =>
  Object.fromEntries(localeKeys.map((key) => [key, value(key)]))

export default defineConfig({
  title: 'React Preserve Portal',
  description: locales.root.description,
  base,
  outDir: '../../dist/apps/docs',
  cleanUrls: false,
  lastUpdated: true,
  sitemap: {
    hostname: origin + base,
    transformItems: (items) =>
      items
        .filter((item) => item.url !== '404.html')
        .map((item) => {
          const english = item.links?.find(
            ({ lang }) => lang === locales.root.lang,
          )
          return english
            ? {
                ...item,
                links: [...item.links!, { ...english, lang: 'x-default' }],
              }
            : item
        }),
  },
  head: [
    ...analyticsHead(
      process.env.DOCS_ANALYTICS_ENABLED,
      process.env.DOCS_ANALYTICS_TOKEN,
      origin,
      base,
    ),
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}logo.svg` }],
    ['meta', { name: 'theme-color', content: '#18181b' }],
  ],
  // Page data is shared by prerendered HTML and the client router. transformHead
  // alone would leave the first page's canonical/share tags behind on navigation.
  transformPageData(pageData, { siteConfig }) {
    if (pageData.relativePath === '404.md') {
      pageData.isNotFound = true
      return
    }

    const [key, sharedPage] = splitLocale(pageData.relativePath)
    const text = locales[key]
    const title = pageData.title || siteConfig.site.title
    const description = pageData.description || text.description
    const url = pageUrl(pageData.relativePath)
    const image = `${origin}${base}social-card.png`
    const imageAlt =
      'React Preserve Portal — one component, main and mini destinations'
    const translations = localeKeys
      .map((other) => ({
        ...locales[other],
        page: localePath(other, `/${sharedPage}`).slice(1),
      }))
      .filter(({ page }) => existsSync(join(siteConfig.srcDir, page)))
    const head: HeadConfig[] = [
      ['link', { rel: 'canonical', href: url }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'React Preserve Portal' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:url', content: url }],
      ['meta', { property: 'og:locale', content: text.ogLocale }],
      ['meta', { property: 'og:image', content: image }],
      ['meta', { property: 'og:image:type', content: 'image/png' }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: imageAlt }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
      ['meta', { name: 'twitter:image', content: image }],
      ['meta', { name: 'twitter:image:alt', content: imageAlt }],
    ]
    for (const { lang, ogLocale, page } of translations) {
      const alternate = { rel: 'alternate', href: pageUrl(page) }
      head.push(['link', { ...alternate, hreflang: lang }])
      if (lang === locales.root.lang) {
        head.push(['link', { ...alternate, hreflang: 'x-default' }])
      }
      if (ogLocale !== text.ogLocale) {
        head.push([
          'meta',
          { property: 'og:locale:alternate', content: ogLocale },
        ])
      }
    }
    pageData.frontmatter.head = [...(pageData.frontmatter.head ?? []), ...head]
  },
  vite: { esbuild: { jsx: 'automatic' } },
  buildEnd: ({ pages, outDir }) =>
    writeLegacyEnglishPages(pages, outDir, origin, base),
  locales: forEachLocale((key) => ({
    label: locales[key].label,
    lang: locales[key].lang,
    description: locales[key].description,
    themeConfig: themeConfig(key),
  })),
  themeConfig: {
    logo: { light: '/logo.svg', dark: '/logo-dark.svg' },
    siteTitle: 'Preserve Portal',
    socialLinks: [
      {
        icon: 'github',
        link: 'https://github.com/kickbelldev/react-preserve-portal',
      },
    ],
    search: {
      provider: 'local',
      options: {
        locales: forEachLocale(searchText),
        miniSearch: {
          options: {
            // Chinese and Japanese put no spaces between words, so the default
            // tokenizer would only match the start of a sentence. Index pairs of
            // characters instead. VitePress sends this function to the browser as
            // text, so it must not use anything defined outside it.
            tokenize: (text) =>
              text
                .split(/[\n\r\p{Z}\p{P}]+/u)
                .flatMap((word) =>
                  word.split(/([\p{sc=Han}\p{sc=Hira}\p{sc=Kana}ー]{2,})/u),
                )
                .flatMap((part) =>
                  /^[\p{sc=Han}\p{sc=Hira}\p{sc=Kana}ー]{2,}$/u.test(part)
                    ? Array.from({ length: part.length - 1 }, (_, start) =>
                        part.slice(start, start + 2),
                      )
                    : part,
                ),
          },
        },
      },
    },
  },
})
