<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import PortalPlayground from './PortalPlayground.vue'

// The text is in each language's index.md, next to the rest of the home page.
const { frontmatter } = useData()
</script>

<template>
  <section v-if="frontmatter.comparison" id="compare" class="home-compare">
    <div class="home-compare-intro">
      <h2>{{ frontmatter.comparison.title }}</h2>
      <p>{{ frontmatter.comparison.details }}</p>
    </div>
    <PortalPlayground compare="home" />
    <a class="home-compare-link" :href="withBase(frontmatter.comparison.link)">
      {{ frontmatter.comparison.linkText }} <span aria-hidden="true">→</span>
    </a>
  </section>
</template>
