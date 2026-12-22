<script setup lang="ts">
import { computed, defineAsyncComponent, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Search, ChevronDown, ChevronRight, ArrowUpRight, Bookmark, Code2, Download, Upload, RotateCcw, X, Check, ShieldCheck, Database, Filter, FileJson, AlertTriangle, Sun, Moon, Github, Settings2, Menu, Command } from 'lucide-vue-next'
import KnowledgeGraph from './components/KnowledgeGraph.vue'
import KnowledgeDrawer from './components/KnowledgeDrawer.vue'
import KnowledgeLibrary from './components/KnowledgeLibrary.vue'
import OverviewDashboard from './components/OverviewDashboard.vue'
import FlashcardPanel from './components/FlashcardPanel.vue'
import { allKnowledge, subjects } from './data'
import type { CodeExample, KnowledgePoint, SubjectId } from './data/types'
import { useLearning, statusLabels } from './composables/useLearning'
import { useWorkbook } from './composables/useWorkbook'

const WorkbookPanel = defineAsyncComponent(() => import('./components/WorkbookPanel.vue'))
const WorkbookMistakes = defineAsyncComponent(() => import('./components/WorkbookMistakes.vue'))
const workbook = useWorkbook()
const mistakeView = ref<'knowledge' | 'workbook'>('knowledge')
const workbookResume = ref(false)
type Tab = 'overview' | 'library' | 'graph' | 'cards' | 'workbook' | 'code' | 'mistakes'
type SessionMode = '今日复习' | '随机刷卡' | '错题巩固'
type CodedPoint = KnowledgePoint & { code: CodeExample }
const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: '总览' }, { id: 'library', label: '知识库' },
  { id: 'graph', label: '知识图谱' }, { id: 'cards', label: '刷卡背诵' },
  { id: 'workbook', label: '习题册' }, { id: 'code', label: '代码复盘' }, { id: 'mistakes', label: '错题本' },
]
const { data, storageError, mastered, duePoints, getProgress, setMistakeNote, toggleMistake, recordActivity, exportBackup, importBackup, reset, tick } = useLearning()
const activeTab = ref<Tab>('overview')
const selectedSubject = ref<SubjectId | null>(null)
const graphSubject = ref<SubjectId | null>(null)
const selectedPoint = ref<KnowledgePoint | null>(null)
const libraryPoint = ref<KnowledgePoint>(allKnowledge[0]!)
const librarySidebarOpen = ref(false)
const mobileNavOpen = ref(false)
const settingsOpen = ref(false)
const settingsTrigger = ref<HTMLButtonElement | null>(null)
const dark = ref(document.documentElement.classList.contains('dark'))
const searchQuery = ref('')
const searchOpen = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const searchIndex = ref(0)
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
let workbookTimer: ReturnType<typeof setInterval>
let restoreFocus: HTMLElement | null = null
const dialogKind = computed(() => selectedPoint.value ? 'detail' : backupOpen.value ? 'backup' : resetOpen.value ? 'reset' : searchOpen.value ? 'search' : '')
const modalOpen = computed(() => !!dialogKind.value)
const subjectName = (id: SubjectId) => subjects.find(subject => subject.id === id)?.name
const searchResults = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase()
  if (!query) return allKnowledge.filter(point => getProgress(point.id).status !== 'mastered').sort((a, b) => b.frequency - a.frequency).slice(0, 6)
  return allKnowledge.filter(point => {
    const { note, mistakeNote } = getProgress(point.id)
    return [point.title, point.shortTitle, point.chapter, subjectName(point.subject), point.summary, ...(point.principles ?? []), ...point.keyPoints, ...point.pitfalls, ...point.tags, point.code?.content, note, mistakeNote].join(' ').toLocaleLowerCase().includes(query)
  })
})
const filteredPoints = computed(() => allKnowledge.filter(point => !selectedSubject.value || point.subject === selectedSubject.value))
const mistakes = computed(() => filteredPoints.value.filter(point => getProgress(point.id).mistake))
const allMistakes = computed(() => allKnowledge.filter(point => getProgress(point.id).mistake).length)
const navMistakes = computed(() => allMistakes.value + workbook.mistakeQuestions.value.length)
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
function notify(message: string) { toast.value = message; clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.value = '', 3500) }
function openDetail(point: KnowledgePoint) { selectedPoint.value = point; searchOpen.value = false; recordActivity() }
function openLibrary(point: KnowledgePoint) {
  restoreFocus = null
  libraryPoint.value = point
  selectedPoint.value = null
  searchOpen.value = false
  changeTab('library')
  recordActivity()
  void nextTick(() => document.getElementById('reading-title')?.focus({ preventScroll: true }))
}
function enterLibrary(subject: SubjectId, chapter?: string) {
  const point = allKnowledge.find(point => point.subject === subject && (!chapter || point.chapter === chapter))
  if (point) openLibrary(point)
}
function changeTab(tab: Tab) {
  activeTab.value = tab
  librarySidebarOpen.value = false
  mobileNavOpen.value = false
  settingsOpen.value = false
  workbookResume.value = false
  window.scrollTo({ top: 0 })
  if (tab === 'cards') startSession('随机刷卡')
}
function openWorkbookPractice() {
  changeTab('workbook')
  workbookResume.value = true
}
function shuffled(points: KnowledgePoint[]) {
  const result = [...points]
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j]!, result[i]!] }
  return result
}
function startSession(mode: SessionMode) {
  sessionMode.value = mode
  const pool = mode === '今日复习' ? duePoints.value.filter(point => !selectedSubject.value || point.subject === selectedSubject.value) : mode === '错题巩固' ? mistakes.value : filteredPoints.value
  sessionPoints.value = mode === '随机刷卡' ? shuffled(pool) : [...pool]
  session.value++
  activeTab.value = 'cards'
  mobileNavOpen.value = false
  window.scrollTo({ top: 0 })
  recordActivity()
}
function overviewSession(mode: SessionMode) { selectedSubject.value = null; startSession(mode) }
async function smartSearch() {
  if (selectedPoint.value || backupOpen.value || resetOpen.value) return
  librarySidebarOpen.value = false
  mobileNavOpen.value = false
  settingsOpen.value = false
  searchOpen.value = true
  await nextTick()
  searchInput.value?.focus()
}
function searchKeydown(event: KeyboardEvent) {
  if (event.isComposing) return
  const size = searchResults.value.length
  if (event.key === 'Enter' && searchResults.value[searchIndex.value]) { event.preventDefault(); openLibrary(searchResults.value[searchIndex.value]!) }
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && size) {
    event.preventDefault()
    searchIndex.value = (searchIndex.value + (event.key === 'ArrowDown' ? 1 : -1) + size) % size
    void nextTick(() => document.getElementById(`search-result-${searchIndex.value}`)?.scrollIntoView({ block: 'nearest' }))
  }
}
function openSettingsWithKeyboard() {
  settingsOpen.value = true
  void nextTick(() => document.querySelector<HTMLButtonElement>('.settings-menu button')?.focus())
}
function chooseFile(event: Event) { importFile.value = (event.target as HTMLInputElement).files?.[0] ?? null; importError.value = '' }
async function confirmImport() {
  if (!importFile.value) return
  try {
    await importBackup(importFile.value)
    mistakeDrafts.value = {}; importFile.value = null
    if (fileInput.value) fileInput.value.value = ''
    backupOpen.value = false; selectedPoint.value = null; changeTab('overview')
    notify(storageError.value || '学习数据已导入，所有进度已同步更新。')
  } catch (error) { importError.value = error instanceof Error ? error.message : '导入失败，请检查文件。' }
}
function confirmReset() {
  reset(); mistakeDrafts.value = {}; resetOpen.value = false; selectedSubject.value = null
  expandedCode.value = null; revealedBlocks.value = {}; changeTab('overview')
  notify('学习记录已重置，从新的起点出发。')
}
function closeModal() {
  if (selectedPoint.value) selectedPoint.value = null
  else if (backupOpen.value) backupOpen.value = false
  else if (resetOpen.value) resetOpen.value = false
  else searchOpen.value = false
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    if (modalOpen.value) closeModal()
    else if (settingsOpen.value) { settingsOpen.value = false; settingsTrigger.value?.focus() }
    else mobileNavOpen.value = false
  }
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); void smartSearch() }
  if (event.key === 'Tab' && modalOpen.value) {
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')
    const elements = [...(dialog?.querySelectorAll<HTMLElement>('button:not(:disabled), input:not([type="file"]), textarea, select, a[href], [tabindex="0"]') ?? [])].filter(element => element.getClientRects().length)
    const first = elements[0], last = elements.at(-1)
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last?.focus() }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === dialog)) { event.preventDefault(); first?.focus() }
  }
}
function onOutsideClick(event: MouseEvent) {
  const path = event.composedPath()
  if (!path.some(target => target instanceof Element && target.matches('.settings-container'))) settingsOpen.value = false
  if (!path.some(target => target instanceof Element && target.matches('.site-header'))) mobileNavOpen.value = false
}
watch(() => modalOpen.value || librarySidebarOpen.value, locked => {
  document.body.style.overflow = locked ? 'hidden' : ''
})
watch(dialogKind, async (kind, previous) => {
  if (kind) {
    librarySidebarOpen.value = false
    if (!previous) {
      const active = document.activeElement as HTMLElement
      restoreFocus = active.closest('.settings-menu') ? settingsTrigger.value : active
    }
    await nextTick()
    if (kind === 'search') searchInput.value?.focus()
    else document.querySelector<HTMLElement>('[role="dialog"]')?.focus()
  } else {
    await nextTick()
    if (restoreFocus?.isConnected) restoreFocus.focus({ preventScroll: true })
  }
})
watch(dark, value => {
  document.documentElement.classList.toggle('dark', value)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', value ? '#090D16' : '#F7F8FA')
  try { localStorage.setItem('408-knowledge-theme', value ? 'dark' : 'light') }
  catch { notify('主题无法持久化，请检查浏览器存储权限。') }
}, { immediate: true, flush: 'sync' })
watch(searchQuery, () => { searchIndex.value = 0 })
watch(storageError, value => { if (value) notify(value) })
watch(selectedSubject, () => { if (activeTab.value === 'cards') startSession(sessionMode.value) })
watch(selfTest, () => { revealedBlocks.value = {} })
onMounted(() => {
  document.addEventListener('keydown', onKeydown); document.addEventListener('click', onOutsideClick)
  studyTimer = setInterval(tick, 15000)
  workbookTimer = setInterval(workbook.tick, 1000)
  if (storageError.value) notify(storageError.value)
})
onBeforeUnmount(() => {
  clearInterval(studyTimer); clearInterval(workbookTimer); clearTimeout(toastTimer)
  document.removeEventListener('keydown', onKeydown); document.removeEventListener('click', onOutsideClick)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="app-shell" :inert="modalOpen">
    <header class="site-header">
      <div class="header-inner">
        <button class="brand" aria-label="408 知识库首页" @click="changeTab('overview')"><svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="m16 3 12 7v13l-12 7L4 23V10L16 3Z" /><path d="m4 10 12 7 12-7M16 17v13M10 7l12 7v12" /></svg><span>408 知识库<small>CMD0707 · 408 LAB</small></span></button>
        <nav class="main-nav" :class="{ open: mobileNavOpen }" aria-label="主导航"><button v-for="tab in tabs" :key="tab.id" :class="{ active: activeTab === tab.id }" :aria-current="activeTab === tab.id ? 'page' : undefined" @click="changeTab(tab.id)">{{ tab.label }}<span v-if="tab.id === 'mistakes' && navMistakes" class="nav-count">{{ navMistakes }}</span></button></nav>
        <div class="header-right">
          <button class="search-trigger" aria-label="打开全局搜索" aria-haspopup="dialog" @click="smartSearch"><Search :size="15" /><span>搜索…</span><kbd>Ctrl K</kbd></button>
          <button class="icon-button theme-toggle" :aria-label="dark ? '切换到亮色模式' : '切换到深色模式'" :title="dark ? '切换到亮色模式' : '切换到深色模式'" @click="dark = !dark"><Sun v-if="dark" :size="17" /><Moon v-else :size="17" /></button>
          <a class="icon-button" href="https://github.com/cmd0707/cmd0707.github.io" target="_blank" rel="noopener noreferrer" aria-label="GitHub 仓库" title="GitHub 仓库"><Github :size="18" /></a>
          <div class="settings-container"><button ref="settingsTrigger" class="icon-button" aria-label="设置与数据备份" aria-haspopup="menu" :aria-expanded="settingsOpen" @click="settingsOpen = !settingsOpen" @keydown.down.prevent="openSettingsWithKeyboard"><Settings2 :size="17" /></button><div v-if="settingsOpen" class="settings-menu" role="menu" aria-label="设置菜单"><p>本地学习数据</p><button role="menuitem" @click="exportBackup(); settingsOpen = false; notify('JSON 备份已导出。')"><Download :size="15" />导出备份</button><button role="menuitem" @click="backupOpen = true; settingsOpen = false"><Upload :size="15" />导入备份</button><div class="menu-divider"></div><button class="danger-text" role="menuitem" @click="resetOpen = true; settingsOpen = false"><RotateCcw :size="15" />重置进度</button><small><ShieldCheck :size="12" />仅保存在此浏览器</small></div></div>
          <button class="icon-button mobile-only" aria-label="切换主导航" :aria-expanded="mobileNavOpen" @click="mobileNavOpen = !mobileNavOpen"><X v-if="mobileNavOpen" :size="19" /><Menu v-else :size="19" /></button>
        </div>
      </div>
    </header>

    <main :class="['workspace', { 'workspace-wide': activeTab === 'library' || activeTab === 'graph' }]">
      <OverviewDashboard v-if="activeTab === 'overview'" @library="enterLibrary" @detail="openDetail" @review="overviewSession('今日复习')" @shuffle="overviewSession('随机刷卡')" @navigate="changeTab" />
      <KnowledgeLibrary v-else-if="activeTab === 'library'" v-model:sidebar-open="librarySidebarOpen" :point="libraryPoint" @select="openLibrary" />
      <KnowledgeGraph v-else-if="activeTab === 'graph'" :filter="graphSubject" @select="openDetail" @filter="graphSubject = $event" />
      <WorkbookPanel v-else-if="activeTab === 'workbook'" :blocked="modalOpen" :resume-on-open="workbookResume" @detail="openDetail" />
      <div v-else class="learning-workspace">
        <div class="module-page-heading"><p class="eyebrow">{{ activeTab === 'cards' ? 'ACTIVE RECALL' : activeTab === 'code' ? 'CODE WORKSPACE' : 'LEARNING INSIGHTS' }}</p><h1>{{ activeTab === 'cards' ? '刷卡背诵' : activeTab === 'code' ? '代码复盘' : '错题本' }}</h1><p>{{ activeTab === 'cards' ? '先回忆，再核对。每一次练习，都在建立更牢固的记忆。' : activeTab === 'code' ? '不止看懂，还要能写出来。专注回忆每一块核心逻辑。' : '留下错因，理清混淆。把薄弱的地方，变成确定的得分点。' }}</p></div>
        <FlashcardPanel v-if="activeTab === 'cards'" :points="sessionPoints" :session="session" :mode="sessionMode" :subject-filter="selectedSubject" :blocked="modalOpen" @filter="selectedSubject = $event" @mode="startSession" @home="changeTab('overview')" @detail="openDetail" @shuffle="startSession('随机刷卡')" />
        <section v-else-if="activeTab === 'mistakes'" class="card collection-panel">
          <div class="module-controls"><div class="session-modes" role="group" aria-label="错题类型"><button :aria-pressed="mistakeView === 'knowledge'" @click="mistakeView = 'knowledge'">知识点错题</button><button :aria-pressed="mistakeView === 'workbook'" @click="mistakeView = 'workbook'">习题错题</button></div></div>
          <WorkbookMistakes v-if="mistakeView === 'workbook'" @practice="openWorkbookPractice" />
          <template v-else>
          <div class="card-heading"><h2><Bookmark :size="17" />我的错题<span class="heading-count">{{ mistakes.length }}</span></h2><button class="text-button" :disabled="!mistakes.length" @click="startSession('错题巩固')">集中巩固<ArrowUpRight :size="15" /></button></div>
          <div class="module-controls"><label class="subject-select"><Filter :size="14" />科目<select v-model="selectedSubject" aria-label="错题本科目筛选"><option :value="null">全部科目</option><option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option></select></label><span class="tiny-label">共 <b>{{ mistakes.length }}</b> 个易错知识点</span></div>
          <div v-if="mistakes.length" class="point-list">
            <article v-for="point in mistakes" :key="point.id" class="point-list-item" :data-subject="point.subject">
              <button class="point-list-main" @click="openDetail(point)"><span class="point-subject-icon">{{ subjects.find(subject => subject.id === point.subject)?.icon }}</span><span><small>{{ subjectName(point.subject) }} · {{ point.chapter }}</small><h4>{{ point.title }}</h4><p>{{ point.pitfalls[0] }}</p><span class="status-badge" :class="getProgress(point.id).status">{{ statusLabels[getProgress(point.id).status] }}</span></span><ChevronRight :size="17" /></button>
              <form class="mistake-note-editor" @submit.prevent="saveMistakeNote(point.id)"><label :for="`mistake-note-${point.id}`">我的错因备注</label><textarea :id="`mistake-note-${point.id}`" :value="mistakeDrafts[point.id] ?? getProgress(point.id).mistakeNote" :aria-label="`错因备注：${point.title}`" maxlength="20000" rows="3" placeholder="哪里容易混淆？写下错因与记忆方法…" @input="mistakeDrafts[point.id] = ($event.target as HTMLTextAreaElement).value"></textarea><div class="mistake-note-actions"><span>{{ mistakeDrafts[point.id] !== undefined && mistakeDrafts[point.id] !== getProgress(point.id).mistakeNote ? '有未保存的修改' : '备注已同步到本地' }}</span><button type="submit" class="text-button"><Check :size="14" />保存备注</button></div></form>
              <button class="remove-mistake" :aria-label="`移出错题本：${point.title}`" @click="toggleMistake(point.id)"><Bookmark :size="14" />移出错题本</button>
            </article>
          </div>
          <div v-else class="empty-state"><Bookmark :size="30" /><h3>{{ selectedSubject ? '这门科目暂无错题' : '错题本还是空的' }}</h3><p>在知识库中收藏易错点，或在刷卡时选择「有点模糊」。</p><button v-if="selectedSubject" class="secondary-button" @click="selectedSubject = null">查看全部科目</button><button v-else class="secondary-button" @click="changeTab('library')">去知识库看看<ArrowUpRight :size="14" /></button></div>
          </template>
        </section>
        <section v-else class="card collection-panel">
          <div class="card-heading"><h2><Code2 :size="17" />核心代码记忆</h2><span class="subtle-chip"><b>{{ codePoints.length }}</b> 段精简代码</span></div>
          <div class="module-controls"><label class="subject-select"><Filter :size="14" />科目<select v-model="selectedSubject" aria-label="代码复盘科目筛选"><option :value="null">全部科目</option><option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option></select></label><button class="memory-switch" role="switch" :aria-checked="selfTest" @click="selfTest = !selfTest"><i :class="{ enabled: selfTest }"></i>记忆自测模式</button></div>
          <div v-if="selfTest" class="self-test-notice"><span>先回忆核心逻辑，再逐块揭晓答案。</span><button class="text-button" :disabled="!hiddenCodeCount" @click="revealAllCode">一键揭晓全部</button></div>
          <div class="code-toolbar"><label><Search :size="15" /><input v-model="codeQuery" aria-label="筛选核心代码" placeholder="查找算法、函数或知识点…" /></label></div>
          <div class="code-list">
            <section v-for="group in codeGroups" :key="group.id" class="code-subject-group" :data-subject="group.id">
              <h3 class="code-group-title"><span>{{ group.icon }}</span>{{ group.name }}<small>{{ group.points.length }} 段</small></h3>
              <article v-for="point in group.points" :key="point.id" class="code-item">
                <button class="code-item-header" :aria-expanded="expandedCode === point.id" @click="expandedCode = expandedCode === point.id ? null : point.id"><span class="code-icon"><Code2 :size="18" /></span><span><h4>{{ point.title }}</h4><small>{{ subjectName(point.subject) }} · {{ point.code.language }}</small></span><ChevronDown v-if="expandedCode === point.id" :size="17" /><ChevronRight v-else :size="17" /></button>
                <div v-if="expandedCode === point.id" class="code-item-body"><p>{{ point.summary }}</p><div v-if="selfTest && point.code.recallRanges?.length" class="code-recall-actions"><span aria-live="polite">{{ hiddenCount(point) ? `还有 ${hiddenCount(point)} 块待回忆` : '本段答案已全部揭晓' }}</span><button class="text-button" :disabled="!hiddenCount(point)" @click="revealCode(point)">揭晓本段答案</button></div>
                  <div v-if="selfTest && point.code.recallRanges?.length" class="code-block recall-code" :aria-label="`${point.title}代码自测`"><template v-for="block in codeBlocks(point)" :key="block.start"><button v-if="block.recall && isHidden(point.id, block.start)" class="code-mask" :aria-label="`揭晓${point.shortTitle ?? point.title}第 ${block.start} 至 ${block.end} 行`" @click="revealBlock(point.id, block.start)"><span>核心逻辑 · 第 {{ block.start }}–{{ block.end }} 行</span><b>点击揭晓</b></button><pre v-else><code>{{ block.text }}</code></pre></template></div>
                  <pre v-else class="code-block"><code>{{ point.code.content }}</code></pre><button class="text-button" @click="openLibrary(point)">在知识库中阅读原理<ArrowUpRight :size="14" /></button>
                </div>
              </article>
            </section>
            <div v-if="!codePoints.length" class="empty-state"><Search :size="30" /><h3>没有匹配的代码</h3><p>换个关键词或清除科目筛选试试。</p><button class="secondary-button" @click="codeQuery = ''; selectedSubject = null">清除筛选</button></div>
          </div>
        </section>
      </div>
    </main>
  </div>

  <Teleport to="body">
    <Transition name="modal"><div v-if="searchOpen" class="modal-backdrop command-backdrop" @click.self="searchOpen = false"><section class="command-dialog" role="dialog" aria-modal="true" aria-labelledby="command-title"><div class="command-input-row"><Search :size="19" /><h2 id="command-title" class="visually-hidden">搜索知识与笔记</h2><input ref="searchInput" v-model="searchQuery" role="combobox" aria-label="全局搜索知识点" aria-expanded="true" aria-controls="command-results" :aria-activedescendant="searchResults.length ? `search-result-${searchIndex}` : undefined" placeholder="搜索知识点、算法、笔记…" autocomplete="off" @keydown="searchKeydown" /><button class="icon-button" aria-label="关闭全局搜索" @click="searchOpen = false"><X :size="18" /></button></div><div class="command-result-heading" aria-live="polite">{{ searchQuery.trim() ? `找到 ${searchResults.length} 个相关知识点` : '推荐阅读' }}</div><div id="command-results" class="command-results" role="listbox" aria-label="全局搜索结果"><button v-for="(point, index) in searchResults" :id="`search-result-${index}`" :key="point.id" role="option" :aria-selected="index === searchIndex" :data-subject="point.subject" @mousemove="searchIndex = index" @click="openLibrary(point)"><span class="subject-dot"></span><span><b>{{ point.title }}</b><small>{{ subjectName(point.subject) }} / {{ point.chapter }}</small></span><ArrowUpRight :size="15" /></button><div v-if="!searchResults.length" class="search-empty">{{ searchQuery.trim() ? '没有找到结果，试试“TCP”或“二叉树”。' : '全部知识点已掌握，可以搜索任意考点继续复习。' }}</div></div><footer class="command-footer"><span><kbd>↑</kbd><kbd>↓</kbd>选择 <kbd>↵</kbd>阅读</span><span><Command :size="12" />搜索知识与本地笔记</span></footer></section></div></Transition>
    <Transition name="drawer"><KnowledgeDrawer v-if="selectedPoint" :point="selectedPoint" @close="selectedPoint = null" @library="openLibrary" /></Transition>
    <Transition name="modal"><div v-if="backupOpen" class="modal-backdrop" @click.self="backupOpen = false"><section class="backup-modal" role="dialog" aria-modal="true" aria-labelledby="backup-title" tabindex="-1"><button class="modal-close icon-button" aria-label="关闭数据备份" @click="backupOpen = false"><X :size="20" /></button><span class="modal-symbol"><Database :size="25" /></span><h2 id="backup-title">保存你的学习轨迹</h2><p>学习状态、错题、个人笔记与学习记录，<br />一份 JSON 备份，随时带走。</p><div class="backup-summary"><span><b>{{ mastered }}</b>已掌握</span><span><b>{{ allMistakes }}</b>错题标记</span><span><b>{{ Object.values(data.points).filter(point => point.note).length }}</b>个人笔记</span></div><button class="secondary-button full-width" @click="exportBackup(); notify('备份文件已导出，请妥善保存。')"><Download :size="16" />先导出当前备份</button><div class="backup-divider"><span>从备份恢复</span></div><input ref="fileInput" type="file" accept=".json,application/json" class="visually-hidden" aria-label="选择 JSON 备份" @change="chooseFile" /><button class="import-picker" @click="fileInput?.click()"><FileJson :size="22" /><span>{{ importFile ? importFile.name : '选择本站导出的 JSON 文件' }}<small>本地读取，不会上传到服务器 · 最大 2 MB</small></span><Upload :size="17" /></button><div v-if="importFile" class="import-confirm"><p><AlertTriangle :size="14" />导入将替换当前记录，建议先导出备份。</p><button class="primary-button full-width" @click="confirmImport">确认替换并导入</button></div><p v-if="importError" class="form-error" role="alert">{{ importError }}</p><p class="backup-privacy"><ShieldCheck :size="13" />此备份仅含知识点记录，习题册记录独立保存</p></section></div></Transition>
    <Transition name="modal"><div v-if="resetOpen" class="modal-backdrop" @click.self="resetOpen = false"><section class="backup-modal reset-modal" role="dialog" aria-modal="true" aria-labelledby="reset-title" tabindex="-1"><button class="modal-close icon-button" aria-label="关闭重置确认" @click="resetOpen = false"><X :size="20" /></button><span class="modal-symbol warning"><RotateCcw :size="25" /></span><h2 id="reset-title">确定重置知识点学习记录？</h2><p>这会清除知识点状态、知识点错题、笔记与连续学习记录，不影响习题册记录或浏览器中的其他数据。</p><p class="reset-warning">此操作无法撤销。建议先导出 JSON 备份。</p><button class="secondary-button full-width" @click="exportBackup(); notify('备份已导出。')"><Download :size="16" />先导出备份</button><div class="flex gap-3 mt-3"><button class="secondary-button flex-1" @click="resetOpen = false">保留记录</button><button class="danger-button flex-1" @click="confirmReset">确认重置</button></div></section></div></Transition>
    <Transition name="toast"><div v-if="toast" class="toast-message" role="status"><Check :size="17" />{{ toast }}</div></Transition>
  </Teleport>
</template>
