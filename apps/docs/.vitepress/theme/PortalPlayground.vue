<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import type { LocaleKey } from '../locales'
import { playgroundStatus } from './messages'

const props = defineProps<{ compare?: boolean | 'home' }>()
const { localeIndex } = useData()
// Each page has its own playground, so the language never changes while mounted.
const locale = localeIndex.value as LocaleKey
const text = playgroundStatus[locale]
const container = ref<HTMLElement>()
const failed = ref(false)
let dispose: (() => void) | undefined
let disposed = false
let observer: IntersectionObserver | undefined

async function load() {
  try {
    const mount =
      props.compare === 'home'
        ? (await import('./home-comparison')).mountHomeComparison
        : props.compare
          ? (await import('./comparison')).mountComparison
          : (await import('./playground')).mountPlayground
    if (!disposed && container.value) {
      dispose = mount(container.value, locale)
    }
  } catch {
    failed.value = true
  }
}

// React, the example and its video load only when the reader gets close.
onMounted(() => {
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer?.disconnect()
      void load()
    },
    { rootMargin: '200px' },
  )
  // The container may have no box of its own, so watch the loading text.
  observer.observe(container.value!.firstElementChild!)
})
onBeforeUnmount(() => {
  disposed = true
  observer?.disconnect()
  dispose?.()
})
</script>

<template>
  <div class="portal-playground" ref="container">
    <p role="status">{{ failed ? text.failed : text.loading }}</p>
  </div>
</template>
