<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import type { LocaleKey } from '../locales'
import { playgroundStatus } from './messages'

const { localeIndex } = useData()
// Each page has its own playground, so the language never changes while mounted.
const locale = localeIndex.value as LocaleKey
const text = playgroundStatus[locale]
const container = ref<HTMLElement>()
const failed = ref(false)
let dispose: (() => void) | undefined
let disposed = false

onMounted(async () => {
  try {
    const { mountPlayground } = await import('./playground')
    if (!disposed && container.value) {
      dispose = mountPlayground(container.value, locale)
    }
  } catch {
    failed.value = true
  }
})
onBeforeUnmount(() => {
  disposed = true
  dispose?.()
})
</script>

<template>
  <div class="portal-playground" ref="container">
    <p role="status">{{ failed ? text.failed : text.loading }}</p>
  </div>
</template>
