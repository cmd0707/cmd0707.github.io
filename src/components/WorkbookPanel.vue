<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { ArrowRight, BookOpen, ChevronDown, FileSliders, ListChecks, Play, RotateCcw } from 'lucide-vue-next'
import { subjects } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { workbookSubjects } from '../data/workbook/registry'
import { useWorkbook, type PaperSettings } from '../composables/useWorkbook'
import WorkbookSession from './WorkbookSession.vue'
import '../workbook.css'

const props = defineProps<{ blocked: boolean; resumeOnOpen?: boolean }>()
const emit = defineEmits<{ detail: [point: KnowledgePoint] }>()
const { session, loading, loadError, storageError, totals, chapters, getProgress, paperPool, startSession, startPaper, restoreSession } = useWorkbook()
const view = ref<'chapters' | 'paper'>('chapters')
const subjectFilter = ref<SubjectId | null>('ds')
const solving = ref(false)
const lifetime = new AbortController()
const actionError = ref('')
const pending = ref<{ ids: string[]; title: string } | { settings: PaperSettings } | null>(null)
const settings = reactive<PaperSettings>({ subjects: [...workbookSubjects], types: ['choice', 'open'], difficulties: ['easy', 'medium', 'hard'], source: 'all', size: 10, limitMinutes: null })
const typeMode = computed({ get: () => settings.types.length === 2 ? 'mixed' : settings.types[0]!, set: (value: 'mixed' | 'choice' | 'open') => { settings.types = value === 'mixed' ? ['choice', 'open'] : [value] } })
const chapterList = computed(() => chapters.value.filter(chapter => !subjectFilter.value || chapter.subject === subjectFilter.value))
const available = computed(() => paperPool(settings).length)
const requested = computed(() => settings.size === 'standard' ? 20 : settings.size)
const subjectName = (id: SubjectId) => subjects.find(subject => subject.id === id)!.shortName
function requestPractice(ids: string[], title: string) { request({ ids, title }) }
function requestPaper() { request({ settings: { ...settings, subjects: [...settings.subjects], types: [...settings.types], difficulties: [...settings.difficulties] } }) }
function request(action: NonNullable<typeof pending.value>) {
  actionError.value = ''
  pending.value = action
  if (!session.value || session.value.finishedAt) void runPending()
}
async function runPending() {
  const action = pending.value
  if (!action) return
  try {
    if ('settings' in action) await startPaper(action.settings, lifetime.signal)
    else await startSession(action.ids, action.title, 'practice', null, lifetime.signal)
    solving.value = true
    pending.value = null
    window.scrollTo({ top: 0 })
  } catch (error) { actionError.value = error instanceof Error ? error.message : '无法开始练习。'; pending.value = null }
}
async function resume() {
  actionError.value = ''
  try { await restoreSession(); solving.value = true; window.scrollTo({ top: 0 }) }
  catch (error) { actionError.value = error instanceof Error ? error.message : '无法恢复练习。' }
}
onMounted(() => {
  if (props.resumeOnOpen) void resume()
  else if (session.value) void restoreSession().catch(() => {})
})
onBeforeUnmount(() => lifetime.abort())
</script>

<template>
  <WorkbookSession v-if="solving && session && !loading" :blocked="props.blocked" @home="solving = false" @detail="emit('detail', $event)" />
  <div v-else class="wb-home">
    <header class="module-page-heading wb-page-heading"><p class="eyebrow">408 WORKBOOK</p><h1>408 习题册</h1><p>按章练习，核对思路。把每一次作答，沉淀为可追踪的进步。</p></header>
    <div class="wb-overview card"><div><span>总刷题进度</span><b class="font-mono tabular-nums">已做 {{ totals.done }} <small>/ 共 {{ totals.total }}</small></b><div class="wb-progress" role="progressbar" aria-label="总刷题进度" :aria-valuenow="totals.completion" aria-valuemin="0" aria-valuemax="100"><i :style="{ width: `${totals.completion}%` }"></i></div></div><div><span>客观题正确率</span><b class="font-mono tabular-nums">{{ totals.choiceDone ? `${totals.accuracy}%` : '—' }}</b><small>{{ totals.choiceDone ? `最近一次作答 · ${totals.choiceDone} 道单选` : '提交单选题后统计' }}</small></div><div><span>待巩固错题</span><b class="font-mono tabular-nums">{{ totals.mistakes }}</b><small>做错或未完全掌握的题目</small></div></div>
    <div class="wb-entry-toolbar"><div class="session-modes wb-view-switch" role="group" aria-label="习题册视图"><button :aria-pressed="view === 'chapters'" @click="view = 'chapters'"><BookOpen :size="15" />章节目录</button><button :aria-pressed="view === 'paper'" @click="view = 'paper'"><FileSliders :size="15" />自定义组卷</button></div><span class="tiny-label">习题与知识点进度分别保存</span></div>
    <div v-if="session && !pending" class="wb-resume card"><div><Play :size="17" /><span>{{ session.title }}<small>{{ session.finishedAt ? '本次成绩单与答题记录已保存' : `答题卡已保存 · ${session.questionIds.length} 道题` }}</small></span></div><button class="text-button" :disabled="loading" @click="resume">{{ session.finishedAt ? '查看记录' : '继续作答' }}<ArrowRight :size="14" /></button></div>
    <div v-if="pending && session && !session.finishedAt" class="wb-confirm card" role="alert"><div><h2>开始新的练习？</h2><p>当前答题卡将被替换；已提交结果与综合题草稿保留，未交卷的小测不计入统计。</p></div><button class="secondary-button" :disabled="loading" @click="pending = null">保留当前练习</button><button class="primary-button" :disabled="loading" @click="runPending">确认开始</button></div>
    <p v-if="actionError || loadError || storageError" class="form-error" role="alert">{{ actionError || loadError || storageError }}</p>
    <p v-if="loading" class="wb-loading" role="status">正在加载所选科目的题库…</p>
    <template v-if="view === 'chapters'">
      <div class="wb-subject-switch" role="group" aria-label="习题册科目"><button :aria-pressed="subjectFilter === null" @click="subjectFilter = null">全部科目</button><button v-for="id in workbookSubjects" :key="id" :data-subject="id" :aria-pressed="subjectFilter === id" @click="subjectFilter = id"><span class="subject-dot"></span>{{ subjectName(id) }}</button></div>
      <div class="wb-chapter-list"><details v-for="(chapter, index) in chapterList" :key="`${chapter.subject}/${chapter.name}`" class="wb-chapter card" :data-subject="chapter.subject" :open="index === 0"><summary><span class="wb-chapter-icon"><BookOpen :size="18" /></span><span class="wb-chapter-title"><small>{{ subjectName(chapter.subject) }}</small><h2>{{ chapter.name }}</h2><span>单选 {{ chapter.choices }} · 综合 {{ chapter.opens }}</span></span><span class="wb-chapter-progress"><span class="font-mono tabular-nums">{{ chapter.done }} / {{ chapter.total }}</span><span class="wb-progress"><i :style="{ width: `${chapter.completion}%` }"></i></span></span><span class="wb-chapter-accuracy"><small>客观正确率</small><b class="font-mono tabular-nums">{{ chapter.choiceDone ? `${chapter.accuracy}%` : '—' }}</b></span><ChevronDown :size="16" /></summary><div class="wb-chapter-actions"><span class="tiny-label">按题库顺序练习，提交后即时核对。</span><button class="secondary-button" :disabled="loading" @click="requestPractice(chapter.questions.map(question => question.id), `${subjectName(chapter.subject)} · ${chapter.name}`)"><ListChecks :size="14" />顺序刷本章</button><button class="text-button" :disabled="loading || chapter.done === chapter.total" @click="requestPractice(chapter.questions.filter(question => !getProgress(question.id).attempts).map(question => question.id), `${chapter.name} · 未做题目`)">只刷未做<ArrowRight :size="14" /></button></div></details></div>
      <div v-if="!chapterList.length" class="empty-state card"><BookOpen :size="28" /><h2>该科题库尚未收录</h2><p>切换科目继续练习。</p></div>
    </template>
    <form v-else class="wb-paper-form card" @submit.prevent="requestPaper">
      <div class="wb-form-heading"><FileSliders :size="20" /><div><h2>自定义小测</h2><p>随机、不重复抽题，交卷后统一核对。</p></div></div>
      <fieldset><legend>科目</legend><div class="wb-check-options"><label v-for="id in workbookSubjects" :key="id"><input v-model="settings.subjects" type="checkbox" :value="id" /><span>{{ subjectName(id) }}</span></label></div></fieldset>
      <fieldset><legend>题型</legend><div class="wb-check-options"><label v-for="item in [{ value: 'choice', label: '单选' }, { value: 'open', label: '综合' }, { value: 'mixed', label: '混合' }]" :key="item.value"><input v-model="typeMode" type="radio" name="paper-type" :value="item.value" /><span>{{ item.label }}</span></label></div></fieldset>
      <fieldset><legend>难度</legend><div class="wb-check-options"><label v-for="item in [{ value: 'easy', label: '基础' }, { value: 'medium', label: '进阶' }, { value: 'hard', label: '较难' }]" :key="item.value"><input v-model="settings.difficulties" type="checkbox" :value="item.value" /><span>{{ item.label }}</span></label></div></fieldset>
      <div class="wb-form-selects"><label>来源<select v-model="settings.source" aria-label="组卷题目来源"><option value="all">全部题目</option><option value="new">未做题目</option><option value="mistakes">错题</option></select></label><label>题量<select v-model="settings.size" aria-label="组卷题量"><option :value="10">10 题</option><option :value="20">20 题</option><option :value="40">40 题</option><option value="standard">408 比例标准小卷</option></select></label><label>计时<select v-model="settings.limitMinutes" aria-label="小测计时方式"><option :value="null">自由计时</option><option :value="30">限时 30 分钟</option><option :value="60">限时 60 分钟</option><option :value="90">限时 90 分钟</option></select></label></div>
      <p v-if="settings.size === 'standard'" class="wb-paper-note">20 题标准小卷，按数据结构 / 组成原理 / 操作系统 / 网络 45:45:35:25 分配。科目筛选与题库余量会影响实际比例。</p>
      <div class="wb-paper-preview"><div><b class="font-mono tabular-nums">可用 {{ available }} / 将抽取 {{ Math.min(available, requested) }} 题</b><p>{{ !available ? '没有符合条件的题目，请调整筛选。' : available < requested ? '当前符合条件的题目不足目标题量，将使用全部可用题目，不重复凑数。' : '题池符合条件，准备开始。' }}</p></div><button type="submit" class="primary-button" :disabled="loading || !available || !!pending"><Play :size="15" />开始小测</button></div>
    </form>
    <footer class="wb-home-footer"><RotateCcw :size="13" />统计采用最近一次已提交结果；重做正确或全部自评掌握后自动移出习题错题。</footer>
  </div>
</template>
