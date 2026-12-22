<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { RotateCcw, Eye, ChevronRight, Check, Shuffle, BookOpen, CircleHelp, Trophy, ArrowLeft, Bookmark } from 'lucide-vue-next'
import { subjects } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { useLearning } from '../composables/useLearning'

type SessionMode = '今日复习' | '随机刷卡' | '错题巩固'
type Rating = 'forgot' | 'uncertain' | 'mastered'

const props = defineProps<{
  points: KnowledgePoint[]
  session: number
  mode: SessionMode
  subjectFilter: SubjectId | null
  blocked: boolean
}>()
const emit = defineEmits<{
  home: []
  detail: [point: KnowledgePoint]
  shuffle: []
  filter: [subject: SubjectId | null]
  mode: [mode: SessionMode]
}>()
const { review, getProgress, toggleMistake } = useLearning()
const index = ref(0)
const revealed = ref(false)
const results = ref({ forgot: 0, uncertain: 0, mastered: 0 })
const frontCard = ref<HTMLElement | null>(null)
const backCard = ref<HTMLElement | null>(null)
const completeHeading = ref<HTMLElement | null>(null)
const current = computed(() => props.points[index.value])
const subject = computed(() => subjects.find(s => s.id === current.value?.subject))
const filterSubject = computed(() => subjects.find(s => s.id === props.subjectFilter))
const filterScope = computed(() => filterSubject.value?.name ?? '全部科目')
const emptyTitle = computed(() => {
  if (props.mode === '今日复习') return props.subjectFilter ? `${filterScope.value}今日暂无待复习` : '今日复习已完成'
  if (props.mode === '错题巩固') return `${filterScope.value}暂无错题`
  return `${filterScope.value}暂无可刷知识点`
})
const emptyMessage = computed(() => {
  if (props.mode === '今日复习') return `${filterScope.value}目前没有到期知识点。可切换科目，或选择随机刷卡继续练习。`
  if (props.mode === '错题巩固') return `${filterScope.value}没有标记的错题。可切换科目，或在学习时将易错知识点加入错题本。`
  return props.subjectFilter
    ? `${filterScope.value}暂时没有知识点，请选择全部科目或其他科目试试。`
    : '暂时没有可刷的知识点。知识点就绪后，可以在这里开始随机练习。'
})

function focusActiveCard() {
  const target = current.value ? (revealed.value ? backCard.value : frontCard.value) : completeHeading.value
  target?.focus({ preventScroll: true })
}

watch(() => props.session, () => {
  const cardFocused = frontCard.value?.contains(document.activeElement) || backCard.value?.contains(document.activeElement)
  index.value = 0
  revealed.value = false
  results.value = { forgot: 0, uncertain: 0, mastered: 0 }
  if (cardFocused) void nextTick(focusActiveCard)
})

function changeSubject(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('filter', value ? value as SubjectId : null)
}

function isInteractiveTarget(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('input, textarea, select, button, a, [contenteditable], dialog, [role="dialog"], [role="alertdialog"], .code-block, pre, code')
}

function hasTextSelection() {
  return !!window.getSelection()?.toString()
}

function flipCard() {
  if (!current.value) return
  revealed.value = !revealed.value
  void nextTick(focusActiveCard)
}

function handleCardClick(event: MouseEvent) {
  if (isInteractiveTarget(event.target) || hasTextSelection()) return
  flipCard()
}

function handleCardEnter(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || props.blocked) return
  if (event.target !== event.currentTarget || hasTextSelection()) return
  event.preventDefault()
  flipCard()
}

function handleSpace(event: KeyboardEvent) {
  if (event.key !== ' ' && event.code !== 'Space') return
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || props.blocked || !current.value) return
  if (isInteractiveTarget(event.target) || hasTextSelection()) return
  event.preventDefault()
  flipCard()
}

onMounted(() => { document.addEventListener('keydown', handleSpace); void nextTick(focusActiveCard) })
onUnmounted(() => document.removeEventListener('keydown', handleSpace))

function rate(rating: Rating) {
  if (!current.value || !revealed.value) return
  review(current.value.id, rating)
  results.value[rating]++
  index.value++
  revealed.value = false
  void nextTick(focusActiveCard)
}
</script>

<template>
  <section class="card flashcard-panel">
    <div class="card-heading">
      <h2><BookOpen :size="18" />刷卡背诵</h2>
      <button type="button" class="text-button" @click.stop="emit('home')"><ArrowLeft :size="15" />返回总览</button>
    </div>
    <div class="module-controls">
      <label class="flashcard-filter">
        <span>科目筛选</span>
        <select :value="subjectFilter ?? ''" aria-label="刷卡科目筛选" @change="changeSubject">
          <option value="">全部科目</option>
          <option v-for="item in subjects" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <div class="session-modes" role="group" aria-label="刷卡模式">
        <button type="button" :class="{ active: mode === '今日复习' }" :aria-pressed="mode === '今日复习'" @click.stop="emit('mode', '今日复习')">今日复习</button>
        <button type="button" :class="{ active: mode === '随机刷卡' }" :aria-pressed="mode === '随机刷卡'" @click.stop="emit('mode', '随机刷卡')">随机刷卡</button>
        <button v-if="mode === '错题巩固'" type="button" class="active" :aria-pressed="true" @click.stop="emit('mode', '错题巩固')">错题巩固</button>
      </div>
    </div>
    <div v-if="current" class="flashcard-body">
      <div class="session-heading"><span class="eyebrow">{{ mode }}</span><span>{{ index + 1 }} / {{ points.length }}</span></div>
      <div class="session-track" role="progressbar" aria-label="本轮复习进度" :aria-valuenow="index" :aria-valuemin="0" :aria-valuemax="points.length"><i :style="{ width: `${index / points.length * 100}%` }"></i></div>
      <div class="flashcard-stage">
        <div class="flashcard-inner" :class="{ flipped: revealed }">
          <div class="flashcard-face flashcard-front" :inert="revealed" :aria-hidden="revealed">
            <div ref="frontCard" class="flashcard" role="button" :tabindex="revealed ? -1 : 0" aria-label="翻转卡片，查看答案" @click="handleCardClick" @keydown.enter="handleCardEnter">
              <div class="flashcard-top">
                <span class="subtle-chip">{{ subject?.name }} · {{ current.chapter }}</span>
                <button type="button" class="icon-button" :class="{ 'text-amber': getProgress(current.id).mistake }" :aria-label="getProgress(current.id).mistake ? '移出错题本' : '加入错题本'" @click.stop="toggleMistake(current.id)"><Bookmark :size="19" :fill="getProgress(current.id).mistake ? 'currentColor' : 'none'" /></button>
              </div>
              <div class="flashcard-question">
                <span class="question-symbol"><CircleHelp :size="28" /></span>
                <p class="eyebrow">先回忆，再看答案</p>
                <h3>{{ current.title }}</h3>
                <p>你能说出它的核心原理与易错点吗？</p>
              </div>
              <p class="flashcard-flip-hint"><Eye :size="17" />点击卡片或按空格翻到背面</p>
            </div>
          </div>
          <div class="flashcard-face flashcard-back" :inert="!revealed" :aria-hidden="!revealed">
            <div ref="backCard" class="flashcard revealed" role="button" :tabindex="revealed ? 0 : -1" aria-label="翻转卡片，返回题目" @click="handleCardClick" @keydown.enter="handleCardEnter">
              <div class="flashcard-top">
                <span class="subtle-chip">{{ subject?.name }} · {{ current.chapter }}</span>
                <button type="button" class="icon-button" :class="{ 'text-amber': getProgress(current.id).mistake }" :aria-label="getProgress(current.id).mistake ? '移出错题本' : '加入错题本'" @click.stop="toggleMistake(current.id)"><Bookmark :size="19" :fill="getProgress(current.id).mistake ? 'currentColor' : 'none'" /></button>
              </div>
              <div class="flashcard-question"><p class="eyebrow">回忆之后，核对答案</p><h3>{{ current.title }}</h3></div>
              <div class="flashcard-answer">
                <h4>核心原理</h4>
                <p>{{ current.summary }}</p>
                <p v-for="paragraph in current.principles" :key="paragraph">{{ paragraph }}</p>
                <h4>高频考点要点</h4>
                <ul class="answer-key-points"><li v-for="item in current.keyPoints" :key="item">{{ item }}</li></ul>
                <div class="answer-pitfalls"><h4>别踩这些坑</h4><p v-for="pitfall in current.pitfalls" :key="pitfall">{{ pitfall }}</p></div>
                <div v-if="current.code" class="answer-code">
                  <h4>代码示例<span> · {{ current.code.language }}</span></h4>
                  <pre class="code-block" @click.stop><code>{{ current.code.content }}</code></pre>
                </div>
                <button type="button" class="text-button" @click.stop="emit('detail', current)">查看完整知识点<ChevronRight :size="15" /></button>
              </div>
              <p class="flashcard-flip-hint">点击空白处或按空格返回正面</p>
            </div>
          </div>
        </div>
      </div>
      <div class="rating-actions">
        <button type="button" :disabled="!revealed" @click.stop="rate('forgot')"><RotateCcw :size="17" />没记住<span>学习中·今天再复习</span></button>
        <button type="button" :disabled="!revealed" @click.stop="rate('uncertain')"><CircleHelp :size="17" />有点模糊<span>加入错题本·明天巩固</span></button>
        <button type="button" :disabled="!revealed" @click.stop="rate('mastered')"><Check :size="17" />已掌握<span>3天后复习</span></button>
      </div>
      <p class="session-tip">{{ revealed ? '根据真实记忆情况选择，自动保存并进入下一张。' : '不用急着翻面，给大脑一次主动回忆的机会。' }}</p>
    </div>
    <div v-else class="session-complete">
      <span class="complete-icon"><Trophy :size="36" /></span>
      <h3 ref="completeHeading" tabindex="-1">{{ points.length ? '这一轮复习，完成了！' : emptyTitle }}</h3>
      <p>{{ points.length ? `共复习 ${points.length} 个知识点，每一小步都算数。` : emptyMessage }}</p>
      <div v-if="points.length" class="session-results">
        <span><b>{{ results.forgot }}</b>没记住</span>
        <span><b>{{ results.uncertain }}</b>有点模糊</span>
        <span><b>{{ results.mastered }}</b>已掌握</span>
      </div>
      <div class="flex justify-center gap-3">
        <button type="button" class="secondary-button" @click.stop="emit('home')">返回首页</button>
        <button type="button" class="primary-button" @click.stop="emit('shuffle')"><Shuffle :size="16" />{{ points.length ? '再来一轮' : '随机刷卡' }}</button>
      </div>
    </div>
  </section>
</template>
