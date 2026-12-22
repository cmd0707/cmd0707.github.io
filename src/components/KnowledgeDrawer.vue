<script setup lang="ts">
import { computed } from 'vue'
import { X, BookOpen, Lightbulb, Code2, NotebookPen, Bookmark, Check, ChevronRight, Circle, Clock3, ListChecks } from 'lucide-vue-next'
import { subjects } from '../data'
import type { KnowledgePoint } from '../data/types'
import { useLearning, statusLabels } from '../composables/useLearning'
import type { LearningStatus } from '../composables/useLearning'

const props = defineProps<{ point: KnowledgePoint }>()
const emit = defineEmits<{ close: [] }>()
const { getProgress, setStatus, setNote, toggleMistake } = useLearning()
const subject = computed(() => subjects.find(s => s.id === props.point.subject)!)
const progress = computed(() => getProgress(props.point.id))
const note = computed({ get: () => progress.value.note, set: (value: string) => setNote(props.point.id, value) })
const statuses: LearningStatus[] = ['new', 'learning', 'mastered']
</script>

<template>
  <div class="modal-backdrop drawer-backdrop" @click.self="emit('close')">
    <aside class="knowledge-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
      <header class="drawer-header"><span class="eyebrow"><BookOpen :size="16" />知识点详情</span><button class="icon-button" aria-label="关闭知识点详情" @click="emit('close')"><X :size="21" /></button></header>
      <div class="drawer-content">
        <div class="breadcrumb"><span>{{ subject.name }}</span><ChevronRight :size="13" /><span>{{ point.chapter }}</span></div>
        <h2 id="drawer-title">{{ point.title }}</h2>
        <div class="drawer-tags">
          <span class="subtle-chip" title="复习优先级参考，非官方考频统计">考频 {{ point.frequency }}/5</span>
          <span class="subtle-chip">{{ point.difficulty }}</span>
          <span v-for="tag in point.tags" :key="tag" class="subtle-chip">{{ tag }}</span>
        </div>
        <section class="detail-section">
          <h3><BookOpen :size="17" />核心原理</h3>
          <p class="drawer-summary">{{ point.summary }}</p>
          <div v-for="(paragraph, index) in point.principles" :key="paragraph" class="principle"><span>{{ String(index + 1).padStart(2, '0') }}</span><p>{{ paragraph }}</p></div>
        </section>
        <section class="detail-section detail-key-points"><h3><ListChecks :size="17" />高频考点要点</h3><ul><li v-for="item in point.keyPoints" :key="item">{{ item }}</li></ul></section>
        <section class="detail-section pitfalls"><h3><Lightbulb :size="17" />易错陷阱</h3><ul><li v-for="pitfall in point.pitfalls" :key="pitfall">{{ pitfall }}</li></ul></section>
        <section v-if="point.code" class="detail-section"><h3><Code2 :size="17" />代码示例<span class="code-language">{{ point.code.language }}</span></h3><pre class="code-block" tabindex="0" role="region" aria-label="代码示例"><code>{{ point.code.content }}</code></pre></section>
        <div class="detail-section"><h3><NotebookPen :size="17" />我的笔记<span class="saved-label"><Check :size="12" />自动保存</span></h3><textarea v-model="note" maxlength="20000" aria-label="个人笔记" placeholder="写下你的理解、记忆口诀，或仍然困惑的地方…" rows="5"></textarea><div class="note-hint">仅保存在此浏览器 · {{ note.length }} / 20000</div></div>
      </div>
      <footer class="drawer-actions"><div class="action-label">这个知识点，你掌握了吗？</div><div class="status-switch"><button v-for="status in statuses" :key="status" :class="[status, { selected: progress.status === status }]" :aria-pressed="progress.status === status" @click="setStatus(point.id, status)"><Check v-if="status === 'mastered'" :size="15" /><Clock3 v-else-if="status === 'learning'" :size="15" /><Circle v-else :size="14" />{{ statusLabels[status] }}</button></div><button class="mistake-toggle" :class="{ active: progress.mistake }" :aria-pressed="progress.mistake" @click="toggleMistake(point.id)"><Bookmark :size="16" :fill="progress.mistake ? 'currentColor' : 'none'" />{{ progress.mistake ? '移出错题本' : '加入错题本' }}<span>{{ progress.mistake ? '已标记，记得常回顾' : '重点难点，留待复盘' }}</span></button></footer>
    </aside>
  </div>
</template>
