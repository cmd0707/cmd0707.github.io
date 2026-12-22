<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Clock3, ListChecks, Minus, RotateCcw, Send } from 'lucide-vue-next'
import { allKnowledge, subjects } from '../data'
import type { KnowledgePoint } from '../data/types'
import type { OptionKey } from '../data/workbook/types'
import { difficultyLabels, masteryLabels, useWorkbook } from '../composables/useWorkbook'
import WorkbookText from './WorkbookText.vue'

const props = defineProps<{ blocked: boolean }>()
const emit = defineEmits<{ home: []; detail: [point: KnowledgePoint] }>()
const { session, currentQuestion: question, currentResponse: response, sessionQuestions, storageError, elapsedSeconds, remainingSeconds, answeredCount, report, getProgress, getDraft, setDraft, setDraftMode, goTo, sessionStatus, selectOption, toggleExcluded, submitCurrent, toggleScoringPoint, setSelfRating, confirmSelfEvaluation, finishSession } = useWorkbook()
const cardOpen = ref(true)
const reviewing = ref(false)
const finishConfirm = ref(false)
const title = ref<HTMLElement | null>(null)
const revealed = computed(() => !!session.value?.finishedAt || (session.value?.mode === 'practice' && !!response.value?.submitted))
const locked = computed(() => !!session.value?.finishedAt || (session.value?.mode === 'practice' && !!response.value?.submitted))
const showReport = computed(() => !!session.value?.finishedAt && !reviewing.value)
const draft = computed({ get: () => question.value ? getDraft(question.value.id) : '', set: value => { if (question.value && !locked.value) setDraft(question.value.id, value) } })
const draftMode = computed({ get: () => question.value ? getProgress(question.value.id).draftMode : 'text', set: value => { if (question.value) setDraftMode(question.value.id, value) } })
const related = computed(() => allKnowledge.filter(point => question.value?.relatedKnowledgeIds.includes(point.id)))
const cardGroups = computed(() => (['choice', 'open'] as const).map(type => ({ type, title: type === 'choice' ? '单选题' : '综合题', questions: sessionQuestions.value.map((item, index) => ({ item, index })).filter(row => row.item.type === type) })).filter(group => group.questions.length))
const timeText = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
const subjectName = (id: string) => subjects.find(subject => subject.id === id)?.shortName
const stateLabel = (id: string) => { const state = sessionStatus(id); return state === 'draft' ? '已作答' : state === 'submitted' ? '已提交' : masteryLabels[state] }
function optionClass(key: OptionKey) {
  return { selected: response.value?.choice === key, excluded: response.value?.excluded.includes(key), correct: revealed.value && question.value?.answer === key, incorrect: revealed.value && response.value?.choice === key && question.value?.answer !== key }
}
function jump(index: number) {
  goTo(index)
  void nextTick(() => title.value?.focus({ preventScroll: true }))
}
function reviewQuestion(index: number) { reviewing.value = true; jump(index) }
function finish() { finishConfirm.value = false; finishSession() }
function onKeydown(event: KeyboardEvent) {
  if (props.blocked || showReport.value || finishConfirm.value || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
  const target = event.target as Element | null
  if (target?.closest('textarea, input, select, [contenteditable="true"], .site-header')) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault(); jump((session.value?.index ?? 0) + (event.key === 'ArrowRight' ? 1 : -1))
  } else if (question.value?.type === 'choice' && /^[a-d1-4]$/i.test(event.key)) {
    event.preventDefault()
    selectOption((/^[1-4]$/.test(event.key) ? ['A', 'B', 'C', 'D'][Number(event.key) - 1] : event.key.toUpperCase()) as OptionKey)
  } else if (event.key === 'Enter' && !target?.closest('button, a')) {
    event.preventDefault(); submitCurrent()
  }
}
watch(() => session.value?.finishedAt, () => { reviewing.value = false; finishConfirm.value = false })
watch(() => question.value?.id, () => { finishConfirm.value = false })
onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div v-if="session" class="wb-session">
    <header class="wb-session-toolbar">
      <button class="text-button" @click="emit('home')"><ArrowLeft :size="15" />章节目录</button>
      <span>{{ session.title }}<small>{{ session.mode === 'exam' ? '模拟自测' : '章节练习' }}</small></span>
      <div class="wb-session-clock font-mono tabular-nums" :class="{ urgent: remainingSeconds !== null && remainingSeconds < 60 }"><Clock3 :size="15" /><span>{{ remainingSeconds === null ? '用时' : '剩余' }} {{ timeText(remainingSeconds ?? elapsedSeconds) }}</span></div>
      <button v-if="!session.finishedAt" class="secondary-button" @click="finishConfirm = true"><Send :size="14" />{{ session.mode === 'exam' ? '交卷' : '结束练习' }}</button>
      <button v-else-if="reviewing" class="secondary-button" @click="reviewing = false">查看成绩单</button>
    </header>
    <div v-if="finishConfirm" class="wb-confirm card" role="alert"><div><h3>{{ session.mode === 'exam' ? '确认交卷？' : '结束本次练习？' }}</h3><p>已作答 {{ answeredCount }} / {{ session.questionIds.length }}。{{ session.mode === 'exam' ? '未作答题目计 0 分，综合题交卷后按采分点自评。' : '已提交结果与草稿会保留，未核对题目不计入完成进度。' }}</p></div><button class="secondary-button" @click="finishConfirm = false">继续作答</button><button class="primary-button" @click="finish">{{ session.mode === 'exam' ? '确认交卷' : '确认结束' }}</button></div>
    <p v-if="storageError" class="form-error" role="alert">{{ storageError }}</p>
    <section v-if="showReport && report" class="wb-report card">
      <div class="wb-report-heading"><ListChecks :size="23" /><div><p class="eyebrow">SESSION REPORT</p><h1>{{ session.mode === 'exam' ? '小测成绩单' : '练习回顾' }}</h1></div></div>
      <div class="wb-report-metrics"><div><span>总正确率</span><b class="font-mono tabular-nums">{{ report.accuracy }}<small>%</small></b></div><div><span>客观题正确率</span><b class="font-mono tabular-nums">{{ report.choiceCount ? `${report.choiceAccuracy}%` : '—' }}</b></div><div><span>题目 / 用时</span><b class="font-mono tabular-nums">{{ report.total }}<small> / {{ timeText(elapsedSeconds) }}</small></b></div></div>
      <p class="wb-report-note">全部采分点掌握才计为正确；各科得分率按采分点比例计算，每题等权，不等同正式考试分数。{{ report.pending ? `还有 ${report.pending} 道综合题待自评，当前为暂计成绩。` : '综合题自评已完成。' }}</p>
      <div class="wb-report-subjects"><div v-for="row in report.bySubject" :key="row.subject" :data-subject="row.subject"><span class="subject-dot"></span><span>{{ subjectName(row.subject) }}</span><b class="font-mono tabular-nums">{{ row.score }}%</b></div></div>
      <h2>薄弱章节</h2><div v-if="report.weakChapters.length" class="wb-weak-list"><div v-for="row in report.weakChapters" :key="`${row.subject}/${row.chapter}`"><span>{{ subjectName(row.subject) }} · {{ row.chapter }}</span><b class="font-mono tabular-nums">{{ row.accuracy }}%</b></div></div><p v-else class="muted">本次题目已全部掌握。</p>
      <div class="wb-report-actions"><button class="primary-button" @click="reviewQuestion(0)"><ListChecks :size="15" />逐题核对与自评</button><button class="secondary-button" @click="emit('home')"><RotateCcw :size="14" />返回习题册</button></div>
    </section>
    <div v-else-if="question && response" class="wb-solving-layout" :class="{ 'card-collapsed': !cardOpen }">
      <article class="wb-question card" :data-question-id="question.id" :data-subject="question.subject">
        <header class="wb-question-heading"><span class="wb-question-number font-mono tabular-nums">{{ String(session.index + 1).padStart(2, '0') }}<small> / {{ session.questionIds.length }}</small></span><span class="subtle-chip">{{ question.type === 'choice' ? '单选题' : '综合题' }}</span><span class="subtle-chip">{{ difficultyLabels[question.difficulty] }}</span><small>{{ subjectName(question.subject) }} · {{ question.chapter }}</small></header>
        <h1 ref="title" class="wb-stem-title" tabindex="-1">{{ question.type === 'choice' ? '选择一个正确答案' : '写下你的解题过程' }}</h1>
        <WorkbookText :text="question.stem" />
        <div v-if="question.type === 'choice'" class="wb-options" role="group" aria-label="单选题选项">
          <div v-for="option in question.options" :key="option.key" class="wb-option" :class="optionClass(option.key)" @contextmenu.prevent="toggleExcluded(option.key)">
            <button class="wb-option-select" :aria-label="`选择 ${option.key}`" :aria-pressed="response.choice === option.key" :disabled="locked" @click="selectOption(option.key)"><b class="font-mono">{{ option.key }}</b><span>{{ option.text }}</span><Check v-if="response.choice === option.key" :size="16" /></button>
            <button class="wb-exclude icon-button" :aria-label="`${response.excluded.includes(option.key) ? '恢复' : '排除'}选项 ${option.key}`" :aria-pressed="response.excluded.includes(option.key)" :disabled="locked" @click="toggleExcluded(option.key)"><Minus :size="16" /></button>
          </div>
          <p class="tiny-label">点击短横线或右键排除干扰项；再次点击可恢复。</p>
        </div>
        <section v-else class="wb-draft"><div class="wb-draft-heading"><label for="workbook-draft">草稿作答</label><div class="session-modes" role="group" aria-label="草稿显示方式"><button :aria-pressed="draftMode === 'text'" @click="draftMode = 'text'">普通文本</button><button :aria-pressed="draftMode === 'code'" @click="draftMode = 'code'">等宽代码</button></div></div><textarea id="workbook-draft" v-model="draft" :class="{ 'font-mono': draftMode === 'code' }" :readonly="locked" rows="9" maxlength="50000" aria-label="综合题草稿作答" placeholder="写下思路、公式或代码…" spellcheck="false"></textarea><span class="tiny-label">{{ storageError ? '尚未保存' : '草稿自动保存于此浏览器' }} · {{ draft.length }} / 50000</span></section>
        <div class="wb-submit-row"><button v-if="!locked" class="primary-button" :disabled="response.submitted || (question.type === 'choice' && !response.choice)" @click="submitCurrent"><Check :size="15" />{{ session.mode === 'exam' ? (response.submitted ? '作答已提交' : '提交本题') : question.type === 'choice' ? '提交答案' : '核对答案' }}</button><span v-if="session.mode === 'exam' && !session.finishedAt" class="tiny-label">交卷后统一显示答案与解析；交卷前仍可修改。</span></div>
        <section v-if="revealed" class="wb-analysis" :class="question.type === 'choice' ? (response.choice === question.answer ? 'is-correct' : 'is-incorrect') : ''">
          <div v-if="question.type === 'choice'" class="wb-verdict" role="status"><Check v-if="response.choice === question.answer" :size="17" /><Minus v-else :size="17" /><b>{{ response.choice === question.answer ? '回答正确' : '需要巩固' }}</b><span>正确答案 {{ question.answer }} · 你的答案 {{ response.choice || '未作答' }}</span></div>
          <template v-else><h2>参考答案</h2><WorkbookText :text="question.answer" /><pre v-if="question.codeAnswer" class="code-block"><code>{{ question.codeAnswer.content }}</code></pre><p v-if="!response.submitted" class="tiny-label">本题未核对，不计入完成进度；可返回章节目录重新练习。</p><div v-else class="wb-self-scoring"><div><h2>采分点自评</h2><span class="status-badge" :class="getProgress(question.id).status">{{ masteryLabels[getProgress(question.id).status] }}</span></div><p class="tiny-label">{{ question.scoringPoints?.length ? '按你的作答勾选：全部为已掌握，部分为部分掌握，未勾选为不会。' : '本题未列分项采分点，请对照参考答案整体自评。' }}</p><div v-if="!question.scoringPoints?.length" class="session-modes" role="group" aria-label="综合题整体自评"><button :aria-pressed="response.manualScore === 0" @click="setSelfRating(0)">不会</button><button :aria-pressed="response.manualScore === 0.5" @click="setSelfRating(0.5)">部分掌握</button><button :aria-pressed="response.manualScore === 1" @click="setSelfRating(1)">已掌握</button></div><label v-for="(point, index) in question.scoringPoints" :key="index"><input type="checkbox" :checked="response.checkedPoints.includes(index)" @change="toggleScoringPoint(index)" /><span>{{ point }}</span></label><button class="text-button" @click="confirmSelfEvaluation"><Check :size="14" />{{ response.selfEvaluated ? '自评已保存' : '确认自评（未勾选记为不会）' }}</button></div></template>
          <h2>解题分析</h2><WorkbookText :text="question.analysis" />
          <div v-if="related.length" class="wb-related"><h3>关联考点</h3><div><button v-for="point in related" :key="point.id" class="subtle-chip" @click="emit('detail', point)">{{ point.shortTitle || point.title }}<ArrowRight :size="12" /></button></div></div>
        </section>
        <footer class="wb-question-footer"><button class="secondary-button" :disabled="session.index === 0" @click="jump(session.index - 1)"><ArrowLeft :size="14" />上一题</button><span class="tiny-label">← → 切题 · A–D / 1–4 选择 · Enter 提交</span><button class="secondary-button" :disabled="session.index === session.questionIds.length - 1" @click="jump(session.index + 1)">下一题<ArrowRight :size="14" /></button></footer>
      </article>
      <aside class="wb-answer-card card" aria-label="答题卡"><button class="wb-answer-card-heading" :aria-expanded="cardOpen" @click="cardOpen = !cardOpen"><ListChecks :size="16" /><span>答题卡</span><ChevronUp v-if="cardOpen" :size="16" /><ChevronDown v-else :size="16" /></button><div v-if="cardOpen" class="wb-answer-card-content"><p class="tiny-label font-mono tabular-nums">已作答 {{ answeredCount }} / {{ session.questionIds.length }}</p><section v-for="group in cardGroups" :key="group.type"><h2>{{ group.title }}</h2><div class="wb-number-grid"><button v-for="row in group.questions" :key="row.item.id" :class="[sessionStatus(row.item.id), { current: row.index === session.index }]" :aria-label="`第 ${row.index + 1} 题：${stateLabel(row.item.id)}`" :aria-current="row.index === session.index ? 'step' : undefined" @click="jump(row.index)"><span class="font-mono tabular-nums">{{ row.index + 1 }}</span><i></i></button></div></section><div class="wb-card-legend"><span><i class="new"></i>未做</span><span><i class="draft"></i>已作答</span><template v-if="session.mode === 'practice' || session.finishedAt"><span><i class="mastered"></i>已掌握</span><span><i class="unmastered"></i>需巩固</span></template><span v-else><i class="submitted"></i>已提交</span></div></div></aside>
    </div>
  </div>
</template>
