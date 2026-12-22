import { computed, ref, shallowRef, watch } from 'vue'
import { loadQuestions, questionCatalog, workbookSubjects } from '../data/workbook/registry'
import type { OptionKey, PracticeQuestion, QuestionDifficulty, QuestionSummary, QuestionType } from '../data/workbook/types'
import type { SubjectId } from '../data/types'
import { useLearning } from './useLearning'

export type Mastery = 'new' | 'mastered' | 'partial' | 'unmastered'
export interface QuestionProgress {
  draft: string
  draftMode: 'text' | 'code'
  attempts: number
  status: Mastery
  score: number | null
}
export interface QuestionResponse {
  draft: string
  choice: OptionKey | null
  excluded: OptionKey[]
  submitted: boolean
  checkedPoints: number[]
  selfEvaluated: boolean
  manualScore: 0 | 0.5 | 1 | null
}
export interface WorkbookSession {
  id: string
  title: string
  mode: 'practice' | 'exam'
  questionIds: string[]
  index: number
  responses: Record<string, QuestionResponse>
  startedAt: number
  finishedAt: number | null
  limitSeconds: number | null
}
interface WorkbookData {
  version: 1
  records: Record<string, QuestionProgress>
  session: WorkbookSession | null
}
export interface PaperSettings {
  subjects: SubjectId[]
  types: QuestionType[]
  difficulties: QuestionDifficulty[]
  source: 'all' | 'new' | 'mistakes'
  size: 10 | 20 | 40 | 'standard'
  limitMinutes: number | null
}

export const masteryLabels: Record<Mastery, string> = { new: '未做', mastered: '已掌握', partial: '部分掌握', unmastered: '不会' }
export const difficultyLabels: Record<QuestionDifficulty, string> = { easy: '基础', medium: '进阶', hard: '较难' }
const STORAGE_KEY = '408-workbook-v1'
const optionKeys: OptionKey[] = ['A', 'B', 'C', 'D']
const metadata = new Map(questionCatalog.map(question => [question.id, question]))
const emptyData = (): WorkbookData => ({ version: 1, records: {}, session: null })
const defaultProgress = (): QuestionProgress => ({ draft: '', draftMode: 'text', attempts: 0, status: 'new', score: null })
const defaultResponse = (): QuestionResponse => ({ draft: '', choice: null, excluded: [], submitted: false, checkedPoints: [], selfEvaluated: false, manualScore: null })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const isTimestamp = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0
const isOption = (value: unknown): value is OptionKey => optionKeys.includes(value as OptionKey)

function validateData(value: unknown): WorkbookData {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.records)) throw new Error('习题记录格式不正确。')
  const result = emptyData()
  for (const [id, record] of Object.entries(value.records)) {
    if (!metadata.has(id)) continue
    if (!isRecord(record) || typeof record.draft !== 'string' || record.draft.length > 50000 || !['text', 'code'].includes(String(record.draftMode)) || !isCount(record.attempts) || !['new', 'mastered', 'partial', 'unmastered'].includes(String(record.status)) || !(record.score === null || (typeof record.score === 'number' && record.score >= 0 && record.score <= 1))) throw new Error('习题记录不完整。')
    result.records[id] = { draft: record.draft, draftMode: record.draftMode as QuestionProgress['draftMode'], attempts: record.attempts, status: record.status as Mastery, score: record.score as number | null }
  }
  const session = value.session
  if (session === null) return result
  if (!isRecord(session) || typeof session.id !== 'string' || typeof session.title !== 'string' || !['practice', 'exam'].includes(String(session.mode)) || !Array.isArray(session.questionIds) || !session.questionIds.length || session.questionIds.length > 1000 || !session.questionIds.every(id => typeof id === 'string' && metadata.has(id)) || new Set(session.questionIds).size !== session.questionIds.length || !isCount(session.index) || !isRecord(session.responses) || !isTimestamp(session.startedAt) || !(session.finishedAt === null || (isTimestamp(session.finishedAt) && session.finishedAt >= session.startedAt)) || !(session.limitSeconds === null || (isCount(session.limitSeconds) && session.limitSeconds > 0 && session.limitSeconds <= 86400))) throw new Error('练习会话格式不正确。')
  const responses: Record<string, QuestionResponse> = {}
  for (const id of session.questionIds as string[]) {
    const response = session.responses[id]
    if (!isRecord(response) || typeof response.draft !== 'string' || response.draft.length > 50000 || !(response.choice === null || isOption(response.choice)) || !Array.isArray(response.excluded) || !response.excluded.every(isOption) || typeof response.submitted !== 'boolean' || !Array.isArray(response.checkedPoints) || !response.checkedPoints.every(isCount) || typeof response.selfEvaluated !== 'boolean' || ![null, 0, 0.5, 1].includes(response.manualScore as number | null)) throw new Error('作答记录格式不正确。')
    responses[id] = { draft: response.draft, choice: response.choice, excluded: [...new Set(response.excluded)], submitted: response.submitted, checkedPoints: [...new Set(response.checkedPoints)], selfEvaluated: response.selfEvaluated, manualScore: response.manualScore as QuestionResponse['manualScore'] }
  }
  result.session = { id: session.id, title: session.title, mode: session.mode as WorkbookSession['mode'], questionIds: session.questionIds as string[], index: Math.min(session.index, session.questionIds.length - 1), responses, startedAt: session.startedAt, finishedAt: session.finishedAt as number | null, limitSeconds: session.limitSeconds as number | null }
  return result
}

const storageError = ref('')
let initial = emptyData()
try {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) initial = validateData(JSON.parse(saved))
} catch {
  storageError.value = '无法读取习题记录，请检查浏览器存储；原知识点记录不受影响。'
}
const data = ref<WorkbookData>(initial)
const loadedQuestions = shallowRef<PracticeQuestion[]>([])
const loading = ref(false)
let pendingLoads = 0
let startVersion = 0
const loadError = ref('')
const now = ref(Date.now())
const session = computed(() => data.value.session)
const questionMap = computed(() => new Map(loadedQuestions.value.map(question => [question.id, question])))
const sessionQuestions = computed(() => session.value?.questionIds.map(id => questionMap.value.get(id)).filter((question): question is PracticeQuestion => !!question) ?? [])
const currentQuestion = computed(() => sessionQuestions.value[session.value?.index ?? 0] ?? null)
const currentResponse = computed(() => currentQuestion.value ? session.value?.responses[currentQuestion.value.id] ?? null : null)
watch(data, () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data.value)); storageError.value = '' }
  catch { storageError.value = '习题记录未能写入本地，请检查存储空间，暂勿关闭页面。' }
}, { deep: true, flush: 'sync' })

function getProgress(id: string) { return data.value.records[id] ?? defaultProgress() }
function ensureProgress(id: string) {
  data.value.records[id] ??= defaultProgress()
  return data.value.records[id]!
}
function isMistake(id: string) { const progress = getProgress(id); return progress.attempts > 0 && progress.status !== 'mastered' }
function getDraft(id: string) { return session.value?.responses[id]?.draft ?? getProgress(id).draft }
function setDraft(id: string, draft: string) {
  const text = draft.slice(0, 50000)
  ensureProgress(id).draft = text
  const response = session.value?.responses[id]
  if (response) {
    response.draft = text
    if (session.value?.mode === 'exam' && !session.value.finishedAt) response.submitted = false
  }
}
function setDraftMode(id: string, mode: QuestionProgress['draftMode']) { ensureProgress(id).draftMode = mode }
const mistakeQuestions = computed(() => questionCatalog.filter(question => isMistake(question.id)))
const percent = (value: number, total: number) => total ? Math.round(value / total * 100) : 0
function statistics(questions: QuestionSummary[]) {
  const completed = questions.filter(question => getProgress(question.id).attempts > 0)
  const choices = completed.filter(question => question.type === 'choice')
  return { total: questions.length, done: completed.length, completion: percent(completed.length, questions.length), choiceDone: choices.length, accuracy: percent(choices.filter(question => getProgress(question.id).score === 1).length, choices.length), mistakes: completed.filter(question => isMistake(question.id)).length }
}
const totals = computed(() => statistics(questionCatalog))
const chapters = computed(() => workbookSubjects.flatMap(subject => {
  const grouped = new Map<string, QuestionSummary[]>()
  for (const question of questionCatalog.filter(question => question.subject === subject)) {
    const list = grouped.get(question.chapter) ?? []
    list.push(question)
    grouped.set(question.chapter, list)
  }
  return [...grouped].map(([name, questions]) => ({ subject, name, questions, choices: questions.filter(question => question.type === 'choice').length, opens: questions.filter(question => question.type === 'open').length, ...statistics(questions) }))
}))

async function ensureSubjects(subjects: SubjectId[]) {
  const missing = [...new Set(subjects)].filter(subject => !loadedQuestions.value.some(question => question.subject === subject))
  if (!missing.length) return
  pendingLoads++
  loading.value = true
  loadError.value = ''
  try {
    const banks = await Promise.all(missing.map(loadQuestions))
    const merged = new Map(loadedQuestions.value.map(question => [question.id, question]))
    banks.flat().forEach(question => merged.set(question.id, question))
    loadedQuestions.value = [...merged.values()]
  } catch {
    loadError.value = '题库加载失败，请检查网络后重试；当前作答记录已保留。'
    throw new Error(loadError.value)
  } finally { loading.value = --pendingLoads > 0 }
}
async function restoreSession() {
  if (session.value) await ensureSubjects(session.value.questionIds.map(id => metadata.get(id)!.subject))
  tick()
}
function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}
function paperPool(settings: PaperSettings) {
  return questionCatalog.filter(question => settings.subjects.includes(question.subject) && settings.types.includes(question.type) && settings.difficulties.includes(question.difficulty) && (settings.source === 'all' || (settings.source === 'new' ? getProgress(question.id).attempts === 0 : isMistake(question.id))))
}
function assemblePaper(settings: PaperSettings) {
  const pool = shuffle(paperPool(settings))
  const size = Math.min(settings.size === 'standard' ? 20 : settings.size, pool.length)
  if (settings.size !== 'standard') return pool.slice(0, size)
  const weights: Record<SubjectId, number> = { ds: 45, co: 45, os: 35, cn: 25 }
  const selectedSubjects = workbookSubjects.filter(subject => settings.subjects.includes(subject))
  const totalWeight = selectedSubjects.reduce((sum, subject) => sum + weights[subject], 0)
  const quotas = selectedSubjects.map(subject => ({ subject, exact: size * weights[subject] / totalWeight, count: Math.floor(size * weights[subject] / totalWeight) }))
  let remaining = size - quotas.reduce((sum, quota) => sum + quota.count, 0)
  for (const quota of [...quotas].sort((a, b) => (b.exact - b.count) - (a.exact - a.count))) {
    if (remaining-- > 0) quota.count++
  }
  const picked = quotas.flatMap(quota => pool.filter(question => question.subject === quota.subject).slice(0, quota.count))
  const ids = new Set(picked.map(question => question.id))
  return shuffle([...picked, ...pool.filter(question => !ids.has(question.id)).slice(0, size - picked.length)])
}
async function startSession(ids: string[], title: string, mode: WorkbookSession['mode'] = 'practice', limitSeconds: number | null = null, signal?: AbortSignal) {
  const version = ++startVersion
  const uniqueIds = [...new Set(ids)].filter(id => metadata.has(id))
  if (!uniqueIds.length) throw new Error('没有符合条件的题目，请调整筛选。')
  await ensureSubjects(uniqueIds.map(id => metadata.get(id)!.subject))
  if (signal?.aborted || version !== startVersion) throw new Error('已取消开始练习。')
  const startedAt = Date.now()
  data.value.session = { id: String(startedAt), title, mode, questionIds: uniqueIds, index: 0, responses: Object.fromEntries(uniqueIds.map(id => [id, { ...defaultResponse(), draft: mode === 'practice' ? getProgress(id).draft : '' }])), startedAt, finishedAt: null, limitSeconds }
  now.value = startedAt
  useLearning().recordActivity()
}
async function startPaper(settings: PaperSettings, signal?: AbortSignal) {
  const questions = assemblePaper(settings)
  await startSession(questions.map(question => question.id), settings.size === 'standard' ? '408 比例标准小卷' : '自定义小测', 'exam', settings.limitMinutes ? settings.limitMinutes * 60 : null, signal)
}
function goTo(index: number) {
  if (session.value) session.value.index = Math.max(0, Math.min(index, session.value.questionIds.length - 1))
}
function selectOption(key: OptionKey) {
  const response = currentResponse.value
  if (!response || (response.submitted && session.value?.mode === 'practice') || session.value?.finishedAt || currentQuestion.value?.type !== 'choice') return
  response.choice = key
  if (session.value?.mode === 'exam') response.submitted = false
  response.excluded = response.excluded.filter(option => option !== key)
}
function toggleExcluded(key: OptionKey) {
  const response = currentResponse.value
  if (!response || (response.submitted && session.value?.mode === 'practice') || session.value?.finishedAt) return
  if (response.excluded.includes(key)) response.excluded = response.excluded.filter(option => option !== key)
  else { response.excluded.push(key); if (response.choice === key) response.choice = null }
  if (session.value?.mode === 'exam') response.submitted = false
}
function responseScore(question: PracticeQuestion, response: QuestionResponse) {
  if (!response.submitted) return 0
  if (question.type === 'choice') return response.choice === question.answer ? 1 : 0
  const points = question.scoringPoints ?? []
  return points.length ? response.checkedPoints.filter(index => index < points.length).length / points.length : (response.manualScore ?? 0)
}
function saveResult(question: PracticeQuestion, response: QuestionResponse, increment: boolean) {
  const progress = ensureProgress(question.id)
  const score = responseScore(question, response)
  progress.score = score
  progress.status = score === 1 ? 'mastered' : score > 0 ? 'partial' : 'unmastered'
  if (increment) progress.attempts++
}
function submitCurrent() {
  const question = currentQuestion.value, response = currentResponse.value
  if (!question || !response || response.submitted || session.value?.finishedAt) return
  if (question.type === 'choice' && !response.choice) return
  if (session.value?.mode === 'exam') { response.submitted = true; return }
  response.submitted = true
  saveResult(question, response, true)
  useLearning().recordActivity().reviews++
}
function toggleScoringPoint(index: number) {
  const question = currentQuestion.value, response = currentResponse.value
  if (!question || !response || !response.submitted || (session.value?.mode === 'exam' && !session.value.finishedAt) || index >= (question.scoringPoints?.length ?? 0)) return
  response.checkedPoints = response.checkedPoints.includes(index) ? response.checkedPoints.filter(point => point !== index) : [...response.checkedPoints, index]
  response.selfEvaluated = true
  saveResult(question, response, false)
}
function setSelfRating(score: 0 | 0.5 | 1) {
  const question = currentQuestion.value, response = currentResponse.value
  if (!question || question.type !== 'open' || question.scoringPoints?.length || !response?.submitted || (session.value?.mode === 'exam' && !session.value.finishedAt)) return
  response.manualScore = score
  response.selfEvaluated = true
  saveResult(question, response, false)
}
function confirmSelfEvaluation() {
  const question = currentQuestion.value, response = currentResponse.value
  if (!question || !response || !response.submitted || (session.value?.mode === 'exam' && !session.value.finishedAt)) return
  response.selfEvaluated = true
  saveResult(question, response, false)
}
function finishSession() {
  const active = session.value
  if (!active || active.finishedAt || sessionQuestions.value.length !== active.questionIds.length) return
  if (active.mode === 'exam') {
    for (const question of sessionQuestions.value) {
      const response = active.responses[question.id]!
      response.submitted = true
      saveResult(question, response, true)
    }
    useLearning().recordActivity().reviews += active.questionIds.length
  }
  active.finishedAt = Math.max(active.startedAt, active.limitSeconds ? Math.min(Date.now(), active.startedAt + active.limitSeconds * 1000) : Date.now())
  now.value = active.finishedAt
}
function tick() {
  now.value = Date.now()
  const active = session.value
  if (active && !active.finishedAt && active.limitSeconds && now.value >= active.startedAt + active.limitSeconds * 1000) finishSession()
}
const elapsedSeconds = computed(() => session.value ? Math.max(0, Math.floor(((session.value.finishedAt ?? now.value) - session.value.startedAt) / 1000)) : 0)
const remainingSeconds = computed(() => session.value?.limitSeconds ? Math.max(0, session.value.limitSeconds - elapsedSeconds.value) : null)
const answeredCount = computed(() => sessionQuestions.value.filter(question => {
  const response = session.value!.responses[question.id]!
  return question.type === 'choice' ? !!response.choice : !!response.draft.trim() || response.submitted
}).length)
function sessionStatus(id: string): 'new' | 'draft' | 'submitted' | Mastery {
  const question = questionMap.value.get(id), response = session.value?.responses[id]
  if (!question || !response) return 'new'
  if (response.submitted) {
    if (session.value?.mode === 'exam' && !session.value.finishedAt) return 'submitted'
    const score = responseScore(question, response)
    return score === 1 ? 'mastered' : score > 0 ? 'partial' : 'unmastered'
  }
  return response.choice || response.draft.trim() ? 'draft' : 'new'
}
const report = computed(() => {
  if (!session.value?.finishedAt) return null
  const rows = sessionQuestions.value.map(question => ({ question, score: responseScore(question, session.value!.responses[question.id]!), pending: question.type === 'open' && session.value!.responses[question.id]!.submitted && !session.value!.responses[question.id]!.selfEvaluated }))
  const scoreOf = (items: typeof rows) => percent(items.reduce((sum, row) => sum + row.score, 0), items.length)
  const bySubject = workbookSubjects.map(subject => ({ subject, total: rows.filter(row => row.question.subject === subject).length, score: scoreOf(rows.filter(row => row.question.subject === subject)) })).filter(row => row.total)
  const weak = new Map<string, { subject: SubjectId; chapter: string; total: number; score: number }>()
  for (const row of rows) {
    const key = `${row.question.subject}/${row.question.chapter}`
    const group = weak.get(key) ?? { subject: row.question.subject, chapter: row.question.chapter, total: 0, score: 0 }
    group.total++; group.score += row.score; weak.set(key, group)
  }
  return { total: rows.length, accuracy: percent(rows.filter(row => row.score === 1).length, rows.length), choiceAccuracy: scoreOf(rows.filter(row => row.question.type === 'choice')), choiceCount: rows.filter(row => row.question.type === 'choice').length, pending: rows.filter(row => row.pending).length, bySubject, weakChapters: [...weak.values()].map(group => ({ ...group, accuracy: percent(group.score, group.total) })).filter(group => group.accuracy < 100).sort((a, b) => a.accuracy - b.accuracy) }
})

export function useWorkbook() {
  return { data, session, loading, loadError, storageError, loadedQuestions, currentQuestion, currentResponse, sessionQuestions, totals, chapters, mistakeQuestions, elapsedSeconds, remainingSeconds, answeredCount, report, getProgress, getDraft, isMistake, setDraft, setDraftMode, statistics, ensureSubjects, restoreSession, paperPool, startSession, startPaper, goTo, sessionStatus, selectOption, toggleExcluded, submitCurrent, toggleScoringPoint, setSelfRating, confirmSelfEvaluation, finishSession, tick }
}
