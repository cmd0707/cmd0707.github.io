<script setup lang="ts">
import { X, BookOpen, ArrowUpRight } from 'lucide-vue-next'
import type { KnowledgePoint } from '../data/types'
import KnowledgeArticle from './KnowledgeArticle.vue'

defineProps<{ point: KnowledgePoint }>()
const emit = defineEmits<{ close: []; library: [point: KnowledgePoint] }>()
</script>

<template>
  <div class="modal-backdrop drawer-backdrop" @click.self="emit('close')">
    <aside class="knowledge-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
      <header class="drawer-header"><span><BookOpen :size="16" />知识点详情</span><button class="icon-button" aria-label="关闭知识点详情" @click="emit('close')"><X :size="20" /></button></header>
      <div class="drawer-content"><KnowledgeArticle :point="point" compact /></div>
      <footer class="drawer-footer"><button class="secondary-button" @click="emit('library', point)">在知识库中打开<ArrowUpRight :size="15" /></button><span class="tiny-label">沉浸阅读，串联理解</span></footer>
    </aside>
  </div>
</template>
