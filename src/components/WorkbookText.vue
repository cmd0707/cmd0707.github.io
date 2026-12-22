<script setup lang="ts">
import { computed } from 'vue'
const props = defineProps<{ text: string }>()
const blocks = computed(() => {
  const result: { code: boolean; text: string; language?: string }[] = []
  const pattern = /```([^\n`]*)\n([\s\S]*?)```/g
  let cursor = 0
  for (const match of props.text.matchAll(pattern)) {
    if (match.index > cursor) result.push({ code: false, text: props.text.slice(cursor, match.index) })
    result.push({ code: true, language: match[1], text: match[2] })
    cursor = match.index + match[0].length
  }
  if (cursor < props.text.length) result.push({ code: false, text: props.text.slice(cursor) })
  return result
})
</script>

<template>
  <div class="wb-rich-text"><template v-for="(block, index) in blocks" :key="index"><pre v-if="block.code" class="code-block" :aria-label="block.language || '代码'"><code>{{ block.text }}</code></pre><p v-else>{{ block.text }}</p></template></div>
</template>
