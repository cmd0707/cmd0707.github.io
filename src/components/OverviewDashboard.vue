<script setup lang="ts">
import { computed } from 'vue'
import { ArrowRight, BookOpen, Network, Code2, Bookmark, Shuffle, ShieldCheck } from 'lucide-vue-next'
import { allKnowledge, chaptersBySubject } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { useLearning, statusLabels } from '../composables/useLearning'

const emit = defineEmits<{
  library: [subject: SubjectId, chapter?: string]
  detail: [point: KnowledgePoint]
  review: []
  shuffle: []
  navigate: [tab: 'cards' | 'graph' | 'code' | 'mistakes']
}>()
const { mastered, learning, percentage, streak, subjectStats, duePoints, getProgress } = useLearning()
const total = allKnowledge.length
const unstarted = computed(() => total - mastered.value - learning.value)
const mistakes = computed(() => allKnowledge.filter(point => getProgress(point.id).mistake).length)
const priorities = computed(() => allKnowledge.filter(point => getProgress(point.id).status !== 'mastered').sort((a, b) => {
  const aLearning = getProgress(a.id).status === 'learning' ? 1 : 0
  const bLearning = getProgress(b.id).status === 'learning' ? 1 : 0
  return bLearning - aLearning || b.frequency - a.frequency
}).slice(0, 6))
const chapters = (id: SubjectId) => chaptersBySubject.get(id) ?? []
const tools = [
  { id: 'cards', label: '刷卡背诵', hint: '用主动回忆巩固记忆', icon: BookOpen },
  { id: 'graph', label: '知识图谱画布', hint: '看见考点之间的联系', icon: Network },
  { id: 'code', label: '核心代码记忆', hint: '从读懂到独立写出', icon: Code2 },
  { id: 'mistakes', label: '错题本', hint: '把薄弱处变成得分点', icon: Bookmark },
] as const
</script>

<template>
  <div class="overview-dashboard">
    <section class="overview-hero" aria-label="学习概览">
      <div class="overview-title">
        <p class="eyebrow">YOUR LEARNING WORKSPACE</p>
        <h1>让知识，有迹可循。</h1>
        <p class="overview-subtitle">共 <b>{{ total }}</b> 个核心考点 <span>·</span> 连续学习 <b>{{ streak }}</b> 天</p>
        <div class="overview-meter">
          <div class="segmented-progress" role="progressbar" aria-label="总体完成率" :aria-valuenow="percentage" aria-valuemin="0" aria-valuemax="100">
            <i class="mastered" :style="{ width: `${total ? mastered / total * 100 : 0}%` }"></i>
            <i class="learning" :style="{ width: `${total ? learning / total * 100 : 0}%` }"></i>
          </div>
          <span class="completion-number">{{ percentage }}<small>%</small></span>
        </div>
        <div class="overview-counts">
          <span><i class="status-dot mastered"></i>已掌握 <b>{{ mastered }}</b></span>
          <span><i class="status-dot learning"></i>学习中 <b>{{ learning }}</b></span>
          <span><i class="status-dot new"></i>未开始 <b>{{ unstarted }}</b></span>
        </div>
      </div>
      <div class="overview-review">
        <button class="primary-button" @click="emit('review')"><BookOpen :size="16" />今日复习 <span class="mono">({{ duePoints.length }})</span><ArrowRight :size="15" /></button>
        <button class="secondary-button" @click="emit('shuffle')"><Shuffle :size="15" />随机刷卡</button>
      </div>
    </section>

    <div class="section-heading"><h2>四科知识体系</h2><span class="tiny-label mono">04 SUBJECTS / {{ total }} POINTS</span></div>
    <section class="subject-bento" aria-label="四科知识体系">
      <article v-for="subject in subjectStats" :key="subject.id" class="card subject-card" :data-subject="subject.id">
        <button class="subject-card-main" :aria-label="`进入${subject.name}知识库`" @click="emit('library', subject.id)">
          <div class="subject-card-top"><span class="subject-badge">{{ subject.icon }}</span><span class="subject-percent">{{ subject.percentage }}<small>%</small></span></div>
          <h3>{{ subject.name }}</h3>
          <p>已掌握 <b>{{ subject.mastered }}</b> / 共 <b>{{ subject.total }}</b><ArrowRight :size="16" /></p>
          <div class="horizontal-progress"><i :style="{ width: `${subject.percentage}%` }"></i></div>
        </button>
        <div class="chapter-tags">
          <button v-for="chapter in chapters(subject.id).slice(0, 5)" :key="chapter.name" :title="chapter.name" @click="emit('library', subject.id, chapter.name)">{{ chapter.name }}</button>
          <button v-if="chapters(subject.id).length > 5" class="mono" :aria-label="`查看${subject.name}全部${chapters(subject.id).length}章`" @click="emit('library', subject.id)">+{{ chapters(subject.id).length - 5 }}</button>
        </div>
      </article>
    </section>

    <section class="overview-workbench">
      <div class="card priority-panel">
        <div class="card-heading"><h2>优先攻克</h2><span class="tiny-label">先巩固，再向前</span></div>
        <div v-if="priorities.length" class="priority-list">
          <button v-for="point in priorities" :key="point.id" :data-subject="point.subject" @click="emit('detail', point)">
            <i class="subject-dot"></i><span class="priority-title">{{ point.title }}<small>{{ point.chapter }}</small></span>
            <span class="frequency-dots" :aria-label="`复习优先级 ${point.frequency}/5`" title="复习优先级参考，非官方考频统计"><i v-for="n in 5" :key="n" :class="{ filled: n <= point.frequency }"></i></span>
            <span class="priority-status" :class="getProgress(point.id).status">{{ statusLabels[getProgress(point.id).status] }}</span>
          </button>
        </div>
        <div v-else class="empty-state"><BookOpen :size="26" /><h3>全部掌握，继续保持。</h3><p>可以开始今日复习，巩固已有的理解。</p></div>
      </div>
      <div class="card quick-workbench">
        <div class="card-heading"><h2>快捷工作台</h2><ArrowRight :size="15" class="muted" /></div>
        <div class="quick-entries">
          <button v-for="tool in tools" :key="tool.id" @click="emit('navigate', tool.id)"><component :is="tool.icon" :size="19" /><span><b>{{ tool.label }}<em v-if="tool.id === 'mistakes'">{{ mistakes }}</em></b><small>{{ tool.hint }}</small></span><ArrowRight :size="15" /></button>
        </div>
      </div>
    </section>
    <footer class="site-footer"><span class="mono">CMD0707 · 408 LAB</span><span><ShieldCheck :size="13" />进度与笔记仅保存在本地</span></footer>
  </div>
</template>
