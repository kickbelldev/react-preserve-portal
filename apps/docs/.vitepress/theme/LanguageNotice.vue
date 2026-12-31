<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { preferredTranslation, type Translation } from './language'
import { translationOffers } from './messages'

// The site root was Korean before English became the default, and published links
// still lead there. Offer the reader's language instead of redirecting, so that
// an English link always opens the English page.
const storageKey = 'docs-language-notice-dismissed'
const { localeIndex, page } = useData()
const translation = ref<Translation | null>(null)

onMounted(() => {
  try {
    if (localStorage.getItem(storageKey)) return
  } catch {
    // Storage can be blocked; the notice then simply returns on the next visit.
  }
  translation.value = preferredTranslation(navigator.languages)
})

const link = computed(() =>
  withBase(
    `/${translation.value}/` +
      page.value.relativePath
        .replace(/(^|\/)index\.md$/, '$1')
        .replace(/\.md$/, '.html'),
  ),
)

function dismiss() {
  translation.value = null
  try {
    localStorage.setItem(storageKey, '1')
  } catch {
    // See above.
  }
}
</script>

<template>
  <aside
    v-if="translation && localeIndex === 'root'"
    class="language-notice"
    :lang="translation"
  >
    <a :href="link">{{ translationOffers[translation].read }}</a>
    <button
      type="button"
      :aria-label="translationOffers[translation].dismiss"
      @click="dismiss"
    >
      ×
    </button>
  </aside>
</template>
