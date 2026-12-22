<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Search, Flame, ChevronDown, ChevronRight, ArrowUpRight, BookOpen, Bookmark, Code2, Clock3, Download, Upload, RotateCcw, X, Check, ShieldCheck, Database, Layers3, Network, Cpu, ListTree, Sparkles, Filter, CheckCircle2, FileJson, AlertTriangle } from 'lucide-vue-next'
import KnowledgeGraph from './components/KnowledgeGraph.vue'
import KnowledgeDrawer from './components/KnowledgeDrawer.vue'
import FlashcardPanel from './components/FlashcardPanel.vue'
import { allKnowledge, chaptersBySubject, subjects } from './data'
import type { CodeExample, KnowledgePoint, SubjectId } from './data/types'
import { useLearning, statusLabels } from './composables/useLearning'

type Tab = 'overview' | 'cards' | 'mistakes' | 'code'
type SessionMode = '今日复习' | '随机刷卡' | '错题巩固'
type CodedPoint = KnowledgePoint & { code: CodeExample }
const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: '首页总览', icon: Network },
  { id: 'cards', label: '刷卡背诵', icon: BookOpen },
  { id: 'mistakes', label: '错题本', icon: Bookmark },
  { id: 'code', label: '代码复盘', icon: Code2 },
]
const { data, storageError, mastered, learning, percentage, subjectStats, streak, todayActivity, duePoints, getProgress, setMistakeNote, toggleMistake, recordActivity, exportBackup, importBackup, reset, tick } = useLearning()
const activeTab = ref<Tab>('overview')
const selectedSubject = ref<SubjectId | null>(null)
const selectedPoint = ref<KnowledgePoint | null>(null)
const highlightedPoint = ref('')
const collapsed = ref<SubjectId[]>([])
const searchQuery = ref('')
const searchOpen = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const backupOpen = ref(false)
const resetOpen = ref(false)
const importFile = ref<File | null>(null)
const importError = ref('')
const fileInput = ref<HTMLInputElement | null>(null)
const toast = ref('')
const sessionPoints = ref<KnowledgePoint[]>([])
const sessionMode = ref<SessionMode>('随机刷卡')
const session = ref(0)
const codeQuery = ref('')
const expandedCode = ref<string | null>(null)
const selfTest = ref(false)
const revealedBlocks = ref<Record<string, number[]>>({})
const mistakeDrafts = ref<Record<string, string>>({})
let toastTimer: ReturnType<typeof setTimeout>
let studyTimer: ReturnType<typeof setInterval>
let restoreFocus: HTMLElement | null = null
const modalOpen = computed(() => !!selectedPoint.value || backupOpen.value || resetOpen.value)
const searchResults = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  if (!query) return []
  return allKnowledge.filter(point => {
    const { note, mistakeNote } = getProgress(point.id)
    return [point.title, point.shortTitle, point.chapter, subjectName(point.subject), point.summary, ...(point.principles ?? []), ...point.keyPoints, ...point.pitfalls, ...point.tags, point.code?.content, note, mistakeNote].join(' ').toLocaleLowerCase().includes(query)
  })
})
const navigation = computed(() => subjectStats.value.map(subject => ({ ...subject, chapters: chaptersBySubject.get(subject.id)! })))
const filteredPoints = computed(() => allKnowledge.filter(p => !selectedSubject.value || p.subject === selectedSubject.value))
const mistakes = computed(() => filteredPoints.value.filter(p => getProgress(p.id).mistake))
const allMistakes = computed(() => allKnowledge.filter(p => getProgress(p.id).mistake).length)
const codePoints = computed(() => {
  const query = codeQuery.value.trim().toLocaleLowerCase()
  return filteredPoints.value.filter((point): point is CodedPoint => !!point.code && `${point.title} ${point.code.content}`.toLocaleLowerCase().includes(query))
})
const codeGroups = computed(() => subjects.map(subject => ({ ...subject, points: codePoints.value.filter(point => point.subject === subject.id) })).filter(subject => subject.points.length))
const hiddenCodeCount = computed(() => codePoints.value.reduce((total, point) => total + hiddenCount(point), 0))
function codeBlocks(point: CodedPoint) {
  const lines = point.code.content.split('\n')
  const blocks: { start: number; end: number; text: string; recall: boolean }[] = []
  let cursor = 1
  for (const [start, end] of point.code.recallRanges ?? []) {
    if (cursor < start) blocks.push({ start: cursor, end: start - 1, text: lines.slice(cursor - 1, start - 1).join('\n'), recall: false })
    blocks.push({ start, end, text: lines.slice(start - 1, end).join('\n'), recall: true })
    cursor = end + 1
  }
  if (cursor <= lines.length) blocks.push({ start: cursor, end: lines.length, text: lines.slice(cursor - 1).join('\n'), recall: false })
  return blocks
}
function isHidden(id: string, start: number) { return selfTest.value && !revealedBlocks.value[id]?.includes(start) }
function hiddenCount(point: CodedPoint) { return point.code.recallRanges?.filter(([start]) => isHidden(point.id, start)).length ?? 0 }
function revealBlock(id: string, start: number) { (revealedBlocks.value[id] ??= []).push(start); recordActivity() }
function revealCode(point: CodedPoint) { revealedBlocks.value[point.id] = (point.code.recallRanges ?? []).map(([start]) => start); recordActivity() }
function revealAllCode() { codePoints.value.forEach(revealCode) }
function saveMistakeNote(id: string) {
  setMistakeNote(id, mistakeDrafts.value[id] ?? getProgress(id).mistakeNote)
  delete mistakeDrafts.value[id]
  notify(storageError.value || '错因备注已保存。')
}
const studyTime = computed(() => {
  const minutes = Math.floor(todayActivity.value.seconds / 60)
  return minutes < 60 ? `${minutes} 分钟` : `${Math.floor(minutes / 60)} 小时 ${minutes % 60} 分`
})
const subjectName = (id: SubjectId) => subjects.find(s => s.id === id)?.name
function notify(message: string) { toast.value = message; clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.value = '', 3500) }
function openDetail(point: KnowledgePoint) { highlightedPoint.value = point.id; selectedPoint.value = point; searchOpen.value = false; recordActivity() }
function changeTab(tab: Tab) {
  activeTab.value = tab
  if (tab === 'cards') startSession('随机刷卡')
}
function shuffled(points: KnowledgePoint[]) {
  const result = [...points]
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j]!, result[i]!] }
  return result
}
function startSession(mode: SessionMode) {
  sessionMode.value = mode
  const pool = mode === '今日复习' ? duePoints.value.filter(p => !selectedSubject.value || p.subject === selectedSubject.value) : mode === '错题巩固' ? mistakes.value : filteredPoints.value
  sessionPoints.value = mode === '随机刷卡' ? shuffled(pool) : [...pool]
  session.value++
  activeTab.value = 'cards'
  recordActivity()
}
function toggleSubject(id: SubjectId) { selectedSubject.value = selectedSubject.value === id ? null : id }
function toggleNavigation(id: SubjectId) { collapsed.value = collapsed.value.includes(id) ? collapsed.value.filter(s => s !== id) : [...collapsed.value, id] }
function smartSearch() { searchInput.value?.focus(); searchOpen.value = true }
function chooseFile(event: Event) { importFile.value = (event.target as HTMLInputElement).files?.[0] ?? null; importError.value = '' }
async function confirmImport() {
  if (!importFile.value) return
  try { await importBackup(importFile.value); mistakeDrafts.value = {}; importFile.value = null; if (fileInput.value) fileInput.value.value = ''; backupOpen.value = false; selectedPoint.value = null; activeTab.value = 'overview'; notify('学习数据已导入，所有进度已同步更新。') }
  catch (error) { importError.value = error instanceof Error ? error.message : '导入失败，请检查文件。' }
}
function confirmReset() { reset(); mistakeDrafts.value = {}; resetOpen.value = false; activeTab.value = 'overview'; selectedSubject.value = null; highlightedPoint.value = ''; expandedCode.value = null; revealedBlocks.value = {}; notify('学习记录已重置，从新的起点出发。') }
function closeModal() { if (selectedPoint.value) selectedPoint.value = null; else if (resetOpen.value) resetOpen.value = false; else backupOpen.value = false }
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') { if (modalOpen.value) closeModal(); else searchOpen.value = false }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); if (!modalOpen.value) smartSearch() }
  if (event.key === 'Tab' && modalOpen.value) {
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
    const elements = [...(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), input, textarea, [tabindex="0"]') ?? [])].filter(el => el.getClientRects().length > 0)
    const first = elements[0]; const last = elements[elements.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
  }
}
function onOutsideClick(event: MouseEvent) { if (!(event.target as Element).closest('.global-search')) searchOpen.value = false }
watch(modalOpen, async value => {
  document.body.style.overflow = value ? 'hidden' : ''
  if (value) { restoreFocus = document.activeElement as HTMLElement; await nextTick(); document.querySelector<HTMLElement>('[role="dialog"]')?.focus() }
  else restoreFocus?.focus()
})
watch(storageError, value => { if (value) notify(value) })
watch(selectedSubject, () => { if (activeTab.value === 'cards') startSession(sessionMode.value) })
watch(selfTest, () => { revealedBlocks.value = {} })
onMounted(() => { document.addEventListener('keydown', onKeydown); document.addEventListener('click', onOutsideClick); studyTimer = setInterval(tick, 15000); if (storageError.value) notify(storageError.value) })
onBeforeUnmount(() => { clearInterval(studyTimer); clearTimeout(toastTimer); document.removeEventListener('keydown', onKeydown); document.removeEventListener('click', onOutsideClick); document.body.style.overflow = '' })
</script>

<template>
  <header class="site-header">
    <div class="header-inner">
      <button class="brand" aria-label="408 计算机核心知识图谱首页" @click="activeTab = 'overview'; selectedSubject = null"><img src="/favicon.svg" alt="" /><span>408<span class="brand-title"> 计算机核心知识图谱</span><small>KNOWLEDGE STUDIO</small></span></button>
      <nav class="main-nav" aria-label="主导航"><button v-for="tab in tabs" :key="tab.id" :class="{ active: activeTab === tab.id }" :aria-current="activeTab === tab.id ? 'page' : undefined" @click="changeTab(tab.id)"><component :is="tab.icon" :size="16" />{{ tab.label }}<span v-if="tab.id === 'mistakes' && allMistakes" class="nav-count">{{ allMistakes }}</span></button></nav>
      <div class="header-right">
        <div class="global-search"><Search :size="16" /><input ref="searchInput" v-model="searchQuery" aria-label="全局搜索知识点" :aria-controls="searchOpen && searchQuery.trim() ? 'global-search-results' : undefined" placeholder="搜索知识点、算法、笔记…" autocomplete="off" @focus="searchOpen = true" @input="searchOpen = true" @keydown.enter="!$event.isComposing && searchResults[0] && openDetail(searchResults[0])" /><kbd>Ctrl K</kbd>
          <div v-if="searchOpen && searchQuery.trim()" id="global-search-results" class="search-results" role="region" aria-label="全局搜索结果"><div class="search-result-heading"><span aria-live="polite">找到 {{ searchResults.length }} 个相关知识点</span><button class="icon-button" aria-label="关闭搜索结果" @click="searchOpen = false"><X :size="14" /></button></div><button v-for="point in searchResults" :key="point.id" @click="openDetail(point)"><span class="search-result-icon"><BookOpen :size="16" /></span><span><b>{{ point.title }}</b><small>{{ subjectName(point.subject) }} · {{ point.chapter }}</small></span><ChevronRight :size="14" /></button><div v-if="!searchResults.length" class="search-empty">没有找到结果，试试“TCP”或“二叉树”。</div></div>
        </div>
        <div class="streak-badge" :data-days="`${streak}天`" :aria-label="`连续学习 ${streak} 天`"><Flame :size="17" fill="#F1A65B" /><span>连续学习 <b>{{ streak }}</b> 天</span></div>
        <button class="avatar" aria-label="打开个人数据备份" @click="backupOpen = true">408</button>
      </div>
    </div>
  </header>

  <main class="workspace">
    <div class="page-intro"><div><span class="intro-dot"></span>知识有迹，复习有序<span class="intro-divider">/</span><span>把每一个知识点，连成你的底气。</span></div><span class="local-only"><ShieldCheck :size="13" />数据仅保存在本地</span></div>
    <section class="card overview-card" aria-label="学习概览">
      <div class="overview-progress"><div class="progress-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#E8ECEF" stroke-width="8" /><circle cx="50" cy="50" r="42" fill="none" stroke="#0F9D8A" stroke-width="8" stroke-linecap="round" :stroke-dasharray="`${percentage * 2.639} 263.9`" transform="rotate(-90 50 50)" /></svg><div><b>{{ percentage }}<small>%</small></b><span>已掌握</span></div></div><div class="overview-title"><h1>408 计算机核心知识图谱</h1><p>共 <b>{{ allKnowledge.length }}</b> 个高频核心知识点</p><div class="overview-counts"><span>已掌握 <b class="text-teal">{{ mastered }}</b></span><i></i><span>学习中 <b class="text-amber">{{ learning }}</b></span><i></i><span>没学过 <b>{{ allKnowledge.length - mastered - learning }}</b></span></div></div></div>
      <div class="overview-review"><h2>今日待复习 <b>{{ duePoints.length }}</b> 个知识点</h2><p>让主动回忆，成为每天的小习惯。</p><div class="flex gap-2.5"><button class="primary-button" @click="startSession('今日复习')"><BookOpen :size="15" />今日复习 <span class="button-count">{{ duePoints.length }}</span></button><button class="secondary-button" @click="startSession('随机刷卡')"><Sparkles :size="15" />随机刷卡</button></div></div>
      <div class="overview-activity"><div class="today-stat"><span><Clock3 :size="15" />今日学习时长 <b>{{ studyTime }}</b></span><span><CheckCircle2 :size="15" />今日已复习 <b>{{ todayActivity.reviews }} 个知识点</b></span></div><div class="data-actions"><button @click="backupOpen = true"><Download :size="14" />数据备份</button><span></span><button @click="resetOpen = true"><RotateCcw :size="13" />重置</button></div></div>
    </section>

    <div class="main-grid">
      <aside class="card navigation-card">
        <div class="card-heading"><h2><ListTree :size="17" />知识体系导航</h2><span class="tiny-label">{{ navigation.length }} 科 · {{ allKnowledge.length }} 点</span></div>
        <div class="navigation-scroll">
          <div v-for="subject in navigation" :key="subject.id" class="nav-subject" :class="{ dimmed: selectedSubject && selectedSubject !== subject.id }">
            <button class="nav-subject-title" :aria-expanded="!collapsed.includes(subject.id)" @click="toggleNavigation(subject.id)"><ChevronRight v-if="collapsed.includes(subject.id)" :size="13" /><ChevronDown v-else :size="13" /><component :is="subject.id === 'ds' ? Layers3 : subject.id === 'os' ? Cpu : subject.id === 'cn' ? Network : Database" :size="15" :style="{ color: subject.color }" /><b>{{ subject.name }}</b><span>{{ subject.percentage }}%</span></button>
            <div v-if="!collapsed.includes(subject.id)" class="chapter-tree">
              <div v-for="chapter in subject.chapters" :key="chapter.name" class="nav-chapter">
                <button class="chapter-label" :class="{ selected: chapter.points.some(p => p.id === highlightedPoint) }" @click="openDetail(chapter.points[0]!)">{{ chapter.name }}</button>
                <button v-for="point in chapter.points" :key="point.id" class="nav-point" :class="{ selected: highlightedPoint === point.id }" :title="point.title" @click="openDetail(point)"><i class="status-dot" :class="getProgress(point.id).status"></i><span>{{ point.shortTitle ?? point.title }}</span></button>
              </div>
            </div>
          </div>
        </div>
        <div class="navigation-bottom"><span class="status-dot mastered"></span>积少成多，知识终会成树。</div>
      </aside>

      <div class="center-column">
        <KnowledgeGraph v-if="activeTab === 'overview'" :filter="selectedSubject" @select="openDetail" @filter="selectedSubject = $event" />
        <FlashcardPanel v-else-if="activeTab === 'cards'" :points="sessionPoints" :session="session" :mode="sessionMode" :subject-filter="selectedSubject" :blocked="modalOpen || (searchOpen && !!searchQuery.trim())" @filter="selectedSubject = $event" @mode="startSession" @home="activeTab = 'overview'" @detail="openDetail" @shuffle="startSession('随机刷卡')" />
        <section v-else-if="activeTab === 'mistakes'" class="card collection-panel">
          <div class="card-heading"><h2><Bookmark :size="18" />错题本<span class="heading-count">{{ mistakes.length }}</span></h2><button class="text-button" :disabled="!mistakes.length" @click="startSession('错题巩固')">集中巩固<ArrowUpRight :size="15" /></button></div>
          <div class="collection-intro"><h3>把易错点，变成得分点。</h3><p>记下错因，反复回顾，直到真正理解。</p></div>
          <div class="module-controls"><label class="subject-select"><Filter :size="14" />科目<select v-model="selectedSubject" aria-label="错题本科目筛选"><option :value="null">全部科目</option><option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option></select></label><span class="tiny-label">共 {{ mistakes.length }} 个易错知识点</span></div>
          <div v-if="mistakes.length" class="point-list">
            <article v-for="point in mistakes" :key="point.id" class="point-list-item">
              <button class="point-list-main" @click="openDetail(point)"><span class="point-subject-icon" :style="{ color: subjects.find(s => s.id === point.subject)?.color }">{{ subjects.find(s => s.id === point.subject)?.icon }}</span><span><small>{{ subjectName(point.subject) }} · {{ point.chapter }}</small><h4>{{ point.title }}</h4><p>{{ point.pitfalls[0] }}</p><span class="status-badge" :class="getProgress(point.id).status">{{ statusLabels[getProgress(point.id).status] }}</span></span><ChevronRight :size="17" /></button>
              <form class="mistake-note-editor" @submit.prevent="saveMistakeNote(point.id)">
                <label :for="`mistake-note-${point.id}`">我的错因备注</label>
                <textarea :id="`mistake-note-${point.id}`" :value="mistakeDrafts[point.id] ?? getProgress(point.id).mistakeNote" :aria-label="`错因备注：${point.title}`" maxlength="20000" rows="3" placeholder="哪里容易混淆？写下错因与记忆方法…" @input="mistakeDrafts[point.id] = ($event.target as HTMLTextAreaElement).value"></textarea>
                <div class="mistake-note-actions"><span>{{ mistakeDrafts[point.id] !== undefined && mistakeDrafts[point.id] !== getProgress(point.id).mistakeNote ? '有未保存的修改' : '备注已同步到本地' }}</span><button type="submit" class="text-button"><Check :size="14" />保存备注</button></div>
              </form>
              <button class="remove-mistake" :aria-label="`移出错题本：${point.title}`" @click="toggleMistake(point.id)"><Bookmark :size="14" />移出错题本</button>
            </article>
          </div>
          <div v-else class="empty-state"><span><Bookmark :size="31" /></span><h3>{{ selectedSubject ? '这门科目暂无错题' : '错题本还是空的' }}</h3><p>在知识点详情中点击「加入错题本」，<br />或在刷卡时选择「有点模糊」。</p><button v-if="selectedSubject" class="secondary-button" @click="selectedSubject = null">查看全部科目</button><button v-else class="secondary-button" @click="activeTab = 'overview'">去探索知识图谱<ArrowUpRight :size="14" /></button></div>
        </section>
        <section v-else class="card collection-panel">
          <div class="card-heading"><h2><Code2 :size="18" />核心代码记忆</h2><span class="subtle-chip">{{ codePoints.length }} 段精简代码</span></div>
          <div class="collection-intro"><h3>不止看懂，还要能写出来。</h3><p>从算法到系统，主动回忆每一块核心逻辑。</p></div>
          <div class="module-controls"><label class="subject-select"><Filter :size="14" />科目<select v-model="selectedSubject" aria-label="代码复盘科目筛选"><option :value="null">全部科目</option><option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option></select></label><button class="memory-switch" role="switch" :aria-checked="selfTest" @click="selfTest = !selfTest"><i :class="{ enabled: selfTest }"></i>记忆自测模式</button></div>
          <div v-if="selfTest" class="self-test-notice"><span>遮罩已标注的核心逻辑，先回忆，再点击逐块揭晓。</span><button class="text-button" :disabled="!hiddenCodeCount" @click="revealAllCode">一键揭晓全部</button></div>
          <div class="code-toolbar"><label><Search :size="15" /><input v-model="codeQuery" aria-label="筛选核心代码" placeholder="查找算法、函数或知识点…" /></label></div>
          <div class="code-list">
            <section v-for="group in codeGroups" :key="group.id" class="code-subject-group">
              <h3 class="code-group-title"><span :style="{ color: group.color }">{{ group.icon }}</span>{{ group.name }}<small>{{ group.points.length }} 段</small></h3>
              <article v-for="point in group.points" :key="point.id" class="code-item">
                <button class="code-item-header" :aria-expanded="expandedCode === point.id" @click="expandedCode = expandedCode === point.id ? null : point.id"><span class="code-icon"><Code2 :size="18" /></span><span><h4>{{ point.title }}</h4><small>{{ subjectName(point.subject) }} · {{ point.code.language }}</small></span><ChevronDown v-if="expandedCode === point.id" :size="17" /><ChevronRight v-else :size="17" /></button>
                <div v-if="expandedCode === point.id" class="code-item-body">
                  <p>{{ point.summary }}</p>
                  <div v-if="selfTest && point.code.recallRanges?.length" class="code-recall-actions"><span aria-live="polite">{{ hiddenCount(point) ? `还有 ${hiddenCount(point)} 块待回忆` : '本段答案已全部揭晓' }}</span><button class="text-button" :disabled="!hiddenCount(point)" @click="revealCode(point)">揭晓本段答案</button></div>
                  <div v-if="selfTest && point.code.recallRanges?.length" class="code-block recall-code" :aria-label="`${point.title}代码自测`">
                    <template v-for="block in codeBlocks(point)" :key="block.start"><button v-if="block.recall && isHidden(point.id, block.start)" class="code-mask" :aria-label="`揭晓${point.shortTitle ?? point.title}第 ${block.start} 至 ${block.end} 行`" @click="revealBlock(point.id, block.start)"><span>核心逻辑 · 第 {{ block.start }}–{{ block.end }} 行</span><b>点击揭晓</b></button><pre v-else><code>{{ block.text }}</code></pre></template>
                  </div>
                  <pre v-else class="code-block"><code>{{ point.code.content }}</code></pre>
                  <button class="text-button" @click="openDetail(point)">查看原理与易错点<ArrowUpRight :size="14" /></button>
                </div>
              </article>
            </section>
            <div v-if="!codePoints.length" class="empty-state"><Search :size="30" /><h3>没有匹配的代码</h3><p>换个关键词或清除科目筛选试试。</p><button class="secondary-button" @click="codeQuery = ''; selectedSubject = null">清除筛选</button></div>
          </div>
        </section>
      </div>

      <aside class="right-column"><section class="card subjects-card"><div class="card-heading"><h2>四个科目进度</h2><button v-if="selectedSubject" class="icon-button" aria-label="清除科目筛选" @click="selectedSubject = null"><X :size="14" /></button><span v-else class="tiny-label">循序渐进</span></div><button v-for="subject in subjectStats" :key="subject.id" class="subject-progress-card" :class="{ selected: selectedSubject === subject.id }" :aria-pressed="selectedSubject === subject.id" @click="toggleSubject(subject.id)"><span class="subject-letter" :style="{ backgroundColor: subject.color }">{{ subject.icon }}</span><div><div class="subject-progress-title"><h3>{{ subject.name }}</h3><b>{{ subject.percentage }}%</b></div><p>{{ subject.total }} 个知识点 · 已掌握 {{ subject.mastered }} · 待复习 {{ subject.due }}</p><div class="horizontal-progress"><i :style="{ width: `${subject.percentage}%`, backgroundColor: subject.color }"></i></div></div></button><p class="subject-filter-hint">点击科目，专注一门知识</p></section>
        <section class="card quick-tools"><div class="card-heading"><h2>快捷工具</h2><Sparkles :size="14" class="muted" /></div><div class="tools-grid"><button @click="startSession('随机刷卡')"><span class="tool-icon blue"><BookOpen :size="18" /></span><span><b>刷卡背诵</b><small>主动回忆</small></span></button><button @click="activeTab = 'mistakes'"><span class="tool-icon amber"><Bookmark :size="18" /></span><span><b>错题本</b><small>{{ allMistakes }} 个标记</small></span></button><button @click="activeTab = 'code'"><span class="tool-icon teal"><Code2 :size="18" /></span><span><b>核心代码</b><small>理解与复盘</small></span></button><button @click="smartSearch"><span class="tool-icon violet"><Search :size="18" /></span><span><b>智能搜索</b><small>知识与笔记</small></span></button></div></section>
        <div class="daily-note"><div><span class="daily-note-icon"><Sparkles :size="19" /></span><span class="eyebrow">给今天的你</span></div><p>理解是根，记忆是叶。<br />每一次复习，都在向上生长。</p><span class="daily-note-footer">KEEP LEARNING, KEEP GROWING<svg viewBox="0 0 80 65" aria-hidden="true"><path d="M40 65V25m0 23C12 47 12 30 14 24c17 2 26 10 26 24m0-10c0-18 11-25 26-25 0 17-12 25-26 25m0-13c-12-8-11-20-6-25 10 6 15 15 6 25" /></svg></span></div>
      </aside>
    </div>
    <footer class="site-footer"><span><img src="/favicon.svg" alt="" />408 Knowledge Studio</span><p>以知识为脉络，以复习为节奏。</p><button @click="backupOpen = true"><ShieldCheck :size="13" />你的学习数据，始终属于你</button></footer>
  </main>

  <Teleport to="body">
    <Transition name="drawer"><KnowledgeDrawer v-if="selectedPoint" :point="selectedPoint" @close="selectedPoint = null" /></Transition>
    <Transition name="modal"><div v-if="backupOpen" class="modal-backdrop" @click.self="backupOpen = false"><section class="backup-modal" role="dialog" aria-modal="true" aria-labelledby="backup-title" tabindex="-1"><button class="modal-close icon-button" aria-label="关闭数据备份" @click="backupOpen = false"><X :size="20" /></button><span class="modal-symbol"><Database :size="27" /></span><h2 id="backup-title">你的努力，值得好好保存。</h2><p>学习状态、错题、个人笔记与学习记录，<br />一份 JSON 备份，随时带走。</p><div class="backup-summary"><span><b>{{ mastered }}</b>已掌握</span><span><b>{{ allMistakes }}</b>错题标记</span><span><b>{{ Object.values(data.points).filter(p => p.note).length }}</b>个人笔记</span></div><button class="primary-button full-width" @click="exportBackup(); notify('备份文件已导出，请妥善保存。')"><Download :size="17" />导出 JSON 备份</button><div class="backup-divider"><span>从备份恢复</span></div><input ref="fileInput" type="file" accept=".json,application/json" class="visually-hidden" aria-label="选择 JSON 备份" @change="chooseFile" /><button class="import-picker" @click="fileInput?.click()"><FileJson :size="22" /><span>{{ importFile ? importFile.name : '选择本站导出的 JSON 文件' }}<small>本地读取，不会上传到任何服务器 · 最大 2 MB</small></span><Upload :size="17" /></button><div v-if="importFile" class="import-confirm"><p><AlertTriangle :size="14" />导入将替换当前学习记录，建议先导出备份。</p><button class="secondary-button full-width" @click="confirmImport">确认替换并导入</button></div><p v-if="importError" class="form-error" role="alert">{{ importError }}</p><p class="backup-privacy"><ShieldCheck :size="13" />所有操作都在你的浏览器本地完成</p></section></div></Transition>
    <Transition name="modal"><div v-if="resetOpen" class="modal-backdrop" @click.self="resetOpen = false"><section class="backup-modal reset-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title" tabindex="-1"><button class="modal-close icon-button" aria-label="关闭重置确认" @click="resetOpen = false"><X :size="20" /></button><span class="modal-symbol warning"><RotateCcw :size="27" /></span><h2 id="reset-title">确定重置所有学习记录？</h2><p>这会清除本站的学习状态、错题、笔记与连续学习记录，不影响浏览器中的其他数据。</p><p class="reset-warning">此操作无法撤销。建议先导出 JSON 备份。</p><button class="secondary-button full-width" @click="exportBackup(); notify('备份已导出。')"><Download :size="16" />先导出备份</button><div class="flex gap-3 mt-3"><button class="secondary-button flex-1" @click="resetOpen = false">保留记录</button><button class="danger-button flex-1" @click="confirmReset">确认重置</button></div></section></div></Transition>
    <Transition name="toast"><div v-if="toast" class="toast-message" role="status"><Check :size="17" />{{ toast }}</div></Transition>
  </Teleport>
</template>
