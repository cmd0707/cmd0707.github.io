import { computed, ref, watch } from 'vue'
import { allKnowledge, subjects } from '../data'
import type { SubjectId } from '../data/types'

export type LearningStatus = 'new' | 'learning' | 'mastered'
export type ReviewRating = 'forgot' | 'uncertain' | 'mastered'
export interface PointProgress {
  status: LearningStatus
  mistake: boolean
  note: string
  mistakeNote: string
  nextReview: string
  reviewCount: number
}
interface Activity { seconds: number; reviews: number }
interface LearningData {
  version: 1
  points: Record<string, PointProgress>
  activity: Record<string, Activity>
}

const STORAGE_KEY = '408-knowledge-studio-v1'
export const statusLabels: Record<LearningStatus, string> = { new: '没学过', learning: '学习中', mastered: '已掌握' }
export const statusColors: Record<LearningStatus, string> = { new: '#C5CDD4', learning: '#E7AD4F', mastered: '#0F9D8A' }
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
function shiftedDate(days: number) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return localDate(date)
}
const emptyData = (): LearningData => ({ version: 1, points: {}, activity: {} })
const defaultProgress = (): PointProgress => ({ status: 'new', mistake: false, note: '', mistakeNote: '', nextReview: '', reviewCount: 0 })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && localDate(new Date(`${value}T12:00:00`)) === value
const isCount = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
const knowledgeIds = new Set(allKnowledge.map(point => point.id))

function validateData(value: unknown): LearningData {
  if (!isRecord(value) || value.version !== 1 || !isRecord(value.points) || !isRecord(value.activity)) throw new Error('备份格式不正确，请选择本站导出的 JSON 文件。')
  const result = emptyData()
  for (const [id, point] of Object.entries(value.points)) {
    if (!knowledgeIds.has(id)) continue
    if (!isRecord(point) || !['new', 'learning', 'mastered'].includes(String(point.status)) || typeof point.mistake !== 'boolean' || typeof point.note !== 'string' || point.note.length > 20000 || !(point.nextReview === '' || isDate(point.nextReview)) || !isCount(point.reviewCount)) throw new Error('备份中的知识点数据不完整，未导入任何数据。')
    const mistakeNote = point.mistakeNote === undefined ? '' : point.mistakeNote
    if (typeof mistakeNote !== 'string' || mistakeNote.length > 20000) throw new Error('备份中的错因备注不正确，未导入任何数据。')
    result.points[id] = { status: point.status as LearningStatus, mistake: point.mistake, note: point.note, mistakeNote, nextReview: point.nextReview, reviewCount: point.reviewCount }
  }
  for (const [date, activity] of Object.entries(value.activity)) {
    if (!isDate(date) || !isRecord(activity) || !isCount(activity.seconds) || !isCount(activity.reviews)) throw new Error('备份中的学习记录不正确，未导入任何数据。')
    result.activity[date] = { seconds: activity.seconds, reviews: activity.reviews }
  }
  return result
}

const storageError = ref('')
let initial = emptyData()
try {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) initial = validateData(JSON.parse(saved))
} catch {
  storageError.value = '无法读取本地学习记录，请检查浏览器存储权限或导入备份。'
}
const data = ref<LearningData>(initial)
const today = ref(localDate())
const engaged = ref(false)
watch(data, () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data.value)) }
  catch { storageError.value = '本地存储写入失败，请及时导出备份，避免学习记录丢失。' }
}, { deep: true, flush: 'sync' })

function getProgress(id: string): PointProgress { return data.value.points[id] ?? defaultProgress() }
function ensureProgress(id: string) { return data.value.points[id] ??= defaultProgress() }
function recordActivity() {
  today.value = localDate()
  engaged.value = true
  return data.value.activity[today.value] ??= { seconds: 0, reviews: 0 }
}
function setStatus(id: string, status: LearningStatus) {
  const point = ensureProgress(id)
  point.status = status
  point.nextReview = status === 'mastered' ? shiftedDate(3) : ''
  recordActivity()
}
function setNote(id: string, note: string) {
  ensureProgress(id).note = note
  recordActivity()
}
function setMistakeNote(id: string, note: string) {
  ensureProgress(id).mistakeNote = note
  recordActivity()
}
function toggleMistake(id: string) {
  const point = ensureProgress(id)
  point.mistake = !point.mistake
  recordActivity()
}
function review(id: string, rating: ReviewRating) {
  const point = ensureProgress(id)
  point.status = rating === 'mastered' ? 'mastered' : 'learning'
  if (rating === 'uncertain') point.mistake = true
  point.nextReview = shiftedDate(rating === 'mastered' ? 3 : rating === 'uncertain' ? 1 : 0)
  point.reviewCount++
  recordActivity().reviews++
}
const duePoints = computed(() => allKnowledge.filter(p => {
  const progress = getProgress(p.id)
  return !progress.nextReview || progress.nextReview <= today.value
}))
const total = allKnowledge.length
const mastered = computed(() => allKnowledge.filter(p => getProgress(p.id).status === 'mastered').length)
const learning = computed(() => allKnowledge.filter(p => getProgress(p.id).status === 'learning').length)
const percentOf = (count: number, size: number) => size ? Math.round(count / size * 100) : 0
const percentage = computed(() => percentOf(mastered.value, total))
const subjectStats = computed(() => subjects.map(subject => {
  const points = allKnowledge.filter(p => p.subject === subject.id)
  const count = points.filter(p => getProgress(p.id).status === 'mastered').length
  return { ...subject, total: points.length, mastered: count, due: duePoints.value.filter(p => p.subject === subject.id).length, percentage: percentOf(count, points.length) }
}))
const streak = computed(() => {
  const date = new Date(`${today.value}T12:00:00`)
  if (!data.value.activity[localDate(date)]) date.setDate(date.getDate() - 1)
  let count = 0
  while (data.value.activity[localDate(date)]) { count++; date.setDate(date.getDate() - 1) }
  return count
})
const todayActivity = computed(() => data.value.activity[today.value] ?? { seconds: 0, reviews: 0 })

export function useLearning() {
  return {
    data, storageError, today, mastered, learning, percentage, subjectStats, streak, todayActivity, duePoints,
    getProgress, setStatus, setNote, setMistakeNote, toggleMistake, review, recordActivity,
    tick() {
      today.value = localDate()
      if (engaged.value && document.visibilityState === 'visible') recordActivity().seconds += 15
    },
    exportBackup() {
      const blob = new Blob([JSON.stringify({ ...data.value, exportedAt: new Date().toISOString() }, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `408-learning-${localDate()}.json`
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    },
    async importBackup(file: File) {
      if (file.size > 2 * 1024 * 1024) throw new Error('备份文件不能超过 2 MB。')
      let parsed: unknown
      try { parsed = JSON.parse(await file.text()) }
      catch { throw new Error('无法解析 JSON，请检查备份文件。') }
      const validated = validateData(parsed)
      data.value = validated
      storageError.value = ''
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(validated)) }
      catch { storageError.value = '备份已载入，但本地存储写入失败，请保留原始备份。' }
    },
    reset() { data.value = emptyData(); engaged.value = false },
    pointsForSubject(subject: SubjectId) { return allKnowledge.filter(p => p.subject === subject) },
  }
}
