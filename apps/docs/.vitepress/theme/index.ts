import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import HomeComparison from './HomeComparison.vue'
import LanguageNotice from './LanguageNotice.vue'
import PortalPlayground from './PortalPlayground.vue'
import { useNotFoundRobots } from './not-found'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'home-hero-before': () => h(LanguageNotice),
      'home-features-before': () => h(HomeComparison),
      'doc-before': () => h(LanguageNotice),
    }),
  setup: useNotFoundRobots,
  enhanceApp({ app }) {
    app.component('PortalPlayground', PortalPlayground)
  },
} satisfies Theme
