<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { ArrowRight, Bookmark, RotateCcw } from 'lucide-vue-next'
import { subjects } from '../data'
import type { SubjectId } from '../data/types'
import { difficultyLabels, masteryLabels, useWorkbook } from '../composables/useWorkbook'
import '../workbook.css'

const emit = defineEmits<{ practice: [] }>()
const { session, mistakeQuestions, loading, loadError, loadedQuestions, getProgress, ensureSubjects, startSession } = useWorkbook()
const subjectFilter = ref<SubjectId | null>(null)
const retryIds = ref<string[] | null>(null)
const lifetime = new AbortController()
const error = ref('')
const questions = computed(() => mistakeQuestions.value.filter(question => !subjectFilter.value || question.subject === subjectFilter.value))
const previews = computed(() => new Map(loadedQuestions.value.map(question => [question.id, question.stem])))
watch(questions, async list => {
  try { await ensureSubjects([...new Set(list.map(question => question.subject))]) }
  catch {}
}, { immediate: true })
const subjectName = (id: SubjectId) => subjects.find(subject => subject.id === id)!.shortName
function request(ids: string[]) {
  retryIds.value = ids; error.value = ''
  if (!session.value || session.value.finishedAt) void retry()
}
async function retry() {
  if (!retryIds.value) return
  try {
    await startSession(retryIds.value, '习题错题巩固', 'practice', null, lifetime.signal)
    retryIds.value = null
    emit('practice')
  } catch (value) { error.value = value instanceof Error ? value.message : '无法开始练习。'; retryIds.value = null }
}
onBeforeUnmount(() => lifetime.abort())
</script>

<template>
  <div class="wb-mistakes"><div class="wb-mistake-toolbar"><h2><Bookmark :size="17" />习题错题 <span class="heading-count font-mono tabular-nums">{{ questions.length }}</span></h2><button class="text-button" :disabled="!questions.length || loading" @click="request(questions.map(question => question.id))"><RotateCcw :size="14" />重刷错题</button></div><div class="wb-mistake-toolbar"><label class="subject-select">科目<select v-model="subjectFilter" aria-label="习题错题科目筛选"><option :value="null">全部科目</option><option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.shortName }}</option></select></label><span class="tiny-label">做错或未完全掌握自动归入，掌握后自动移出。</span></div>
    <div v-if="retryIds && session && !session.finishedAt" class="wb-confirm card"><div><h3>开始错题巩固？</h3><p>将替换当前未结束答题卡，已提交结果与草稿保留。</p></div><button class="secondary-button" :disabled="loading" @click="retryIds = null">保留当前练习</button><button class="primary-button" :disabled="loading" @click="retry">确认重刷</button></div>
    <p v-if="error || loadError" class="form-error" role="alert">{{ error || loadError }}</p><p v-if="loading" class="tiny-label" role="status">正在加载错题…</p>
    <div v-if="questions.length" class="wb-mistake-list"><article v-for="question in questions" :key="question.id" class="wb-mistake-item" :data-subject="question.subject"><div><small>{{ subjectName(question.subject) }} · {{ question.chapter }} · {{ question.id }}</small><h3>{{ question.type === 'choice' ? '单选题' : '综合题' }} · {{ difficultyLabels[question.difficulty] }}</h3><p>{{ previews.get(question.id) || '题干加载中…' }}</p><span class="status-badge" :class="getProgress(question.id).status">{{ masteryLabels[getProgress(question.id).status] }}</span></div><button class="secondary-button" :disabled="loading" @click="request([question.id])">重做本题<ArrowRight :size="14" /></button></article></div>
    <div v-else class="empty-state"><Bookmark :size="28" /><h3>暂无待巩固习题</h3><p>在习题册作答后，未掌握的题目会出现在这里。</p></div>
  </div>
</template>
