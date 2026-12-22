<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Bookmark, Check, Copy, Code2, NotebookPen, ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { allKnowledge, subjects } from '../data'
import type { KnowledgePoint } from '../data/types'
import { useLearning, statusLabels } from '../composables/useLearning'
import type { LearningStatus } from '../composables/useLearning'

const props = defineProps<{ point: KnowledgePoint; compact?: boolean }>()
const emit = defineEmits<{ navigate: [point: KnowledgePoint] }>()
const { getProgress, setStatus, setNote, toggleMistake, storageError } = useLearning()
const subject = computed(() => subjects.find(item => item.id === props.point.subject)!)
const progress = computed(() => getProgress(props.point.id))
const note = computed({ get: () => progress.value.note, set: (value: string) => setNote(props.point.id, value) })
const statuses: LearningStatus[] = ['new', 'learning', 'mastered']
const siblings = computed(() => allKnowledge.filter(point => point.subject === props.point.subject))
const position = computed(() => siblings.value.findIndex(point => point.id === props.point.id))
const previous = computed(() => siblings.value[position.value - 1])
const next = computed(() => siblings.value[position.value + 1])
const copyLabel = ref('复制代码')
watch(() => props.point.id, () => { copyLabel.value = '复制代码' })
async function copyCode() {
  if (!props.point.code) return
  try { await navigator.clipboard.writeText(props.point.code.content); copyLabel.value = '已复制' }
  catch { copyLabel.value = '复制失败，请选择代码复制' }
}
</script>

<template>
  <article class="knowledge-article" :class="{ compact }" :data-subject="point.subject" :data-reading-id="point.id">
    <div class="breadcrumb"><span>{{ subject.name }}</span><span>/</span><span>{{ point.chapter }}</span></div>
    <component :is="compact ? 'h2' : 'h1'" :id="compact ? 'drawer-title' : 'reading-title'" class="article-title" tabindex="-1">{{ point.title }}</component>
    <div class="article-tags"><span class="subtle-chip" title="复习优先级参考，非官方考频统计">考频 <b>{{ point.frequency }}/5</b></span><span class="subtle-chip">{{ point.difficulty }}</span><span v-for="tag in point.tags" :key="tag" class="article-tag">{{ tag }}</span></div>
    <p class="article-lead">{{ point.summary }}</p>
    <section v-if="point.principles?.length" class="detail-section"><h3>核心原理</h3><p v-for="paragraph in point.principles" :key="paragraph">{{ paragraph }}</p></section>
    <section class="detail-section detail-key-points"><h3>核心要点</h3><ul><li v-for="item in point.keyPoints" :key="item">{{ item }}</li></ul></section>
    <section class="detail-section pitfalls"><h3>高频易错点</h3><ul><li v-for="item in point.pitfalls" :key="item">{{ item }}</li></ul></section>
    <section v-if="point.code" class="detail-section">
      <div class="section-heading"><h3><Code2 :size="16" />核心代码 <span class="code-language">{{ point.code.language }}</span></h3><button class="text-button" :aria-label="copyLabel" @click="copyCode"><Check v-if="copyLabel === '已复制'" :size="14" /><Copy v-else :size="14" />{{ copyLabel }}</button></div>
      <pre class="code-block" tabindex="0" role="region" aria-label="代码示例"><code>{{ point.code.content }}</code></pre>
    </section>
    <section class="detail-section note-section"><h3><NotebookPen :size="16" />个人笔记<span class="saved-label" role="status">{{ storageError ? '保存失败，请导出备份' : '自动保存到本地' }}</span></h3><textarea v-model="note" maxlength="20000" aria-label="个人笔记" rows="5" placeholder="写下你的理解、记忆口诀，或仍然困惑的地方…"></textarea><div class="note-hint mono">{{ note.length }} / 20000</div></section>
    <div class="article-actions">
      <div class="status-switch" role="group" aria-label="知识点掌握状态"><button v-for="status in statuses" :key="status" :class="[status, { selected: progress.status === status }]" :aria-pressed="progress.status === status" @click="setStatus(point.id, status)">{{ statusLabels[status] }}</button></div>
      <button class="mistake-toggle" :class="{ active: progress.mistake }" :aria-pressed="progress.mistake" @click="toggleMistake(point.id)"><Bookmark :size="16" :fill="progress.mistake ? 'currentColor' : 'none'" />{{ progress.mistake ? '移出错题本' : '收藏至错题本' }}</button>
    </div>
    <nav v-if="!compact" class="article-pagination" aria-label="知识点翻页">
      <button :disabled="!previous" @click="previous && emit('navigate', previous)"><span><ArrowLeft :size="14" />上一篇</span><b>{{ previous?.title ?? '已是第一篇' }}</b></button>
      <button :disabled="!next" @click="next && emit('navigate', next)"><span>下一篇<ArrowRight :size="14" /></span><b>{{ next?.title ?? '已是最后一篇' }}</b></button>
    </nav>
  </article>
</template>
