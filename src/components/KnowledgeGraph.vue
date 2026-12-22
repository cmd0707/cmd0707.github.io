<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { Minus, Plus, Maximize, Network, MousePointer2 } from 'lucide-vue-next'
import { allKnowledge, chaptersBySubject, subjects } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { useLearning, statusColors, statusLabels } from '../composables/useLearning'

const props = defineProps<{ filter: SubjectId | null }>()
const emit = defineEmits<{ select: [point: KnowledgePoint]; filter: [id: SubjectId | null] }>()
const { subjectStats, getProgress } = useLearning()
const stage = ref<HTMLDivElement | null>(null)
const BASE_ZOOM = 0.75
const MIN_ZOOM = 0.6
const MAX_ZOOM = 1.5
const zoom = ref(BASE_ZOOM)
const focused = ref(false)
const expanded = ref(new Set<string>())
const isFocused = computed(() => focused.value && props.filter !== null)

const PAGE_PADDING = 34
const LEAF_GAP = 12
const CHAPTER_GAP = 16
const SUBJECT_GAP = 48
const SHADOW_PADDING = 6
const ROOT_RADIUS = 70
const ROOT_HEIGHT = 184
const LINE_HEIGHT = 20
const LEAF_WIDTH = 240

type Subject = (typeof subjects)[number]
interface ChapterGroup {
  key: string
  name: string
  points: KnowledgePoint[]
}
interface LeafNode {
  point: KnowledgePoint
  lines: string[]
  x: number
  y: number
  width: number
  height: number
}
interface ChapterNode extends ChapterGroup {
  expanded: boolean
  lines: string[]
  x: number
  y: number
  width: number
  height: number
  subtreeHeight: number
  leafStackHeight: number
  leaves: LeafNode[]
}
interface SubjectNode {
  subject: Subject
  left: boolean
  x: number
  y: number
  width: number
  height: number
  occupiedHeight: number
  chapterStackHeight: number
  lines: string[]
  total: number
  percentage: number
  chapters: ChapterNode[]
}

const subjectGroups = subjects.map(subject => ({
  subject,
  chapters: chaptersBySubject.get(subject.id)!.map(chapter => ({
    ...chapter, key: JSON.stringify([subject.id, chapter.name]),
  })),
}))

// Reserve extra glyph width so mixed-script labels fit without truncation.
function wrapText(text: string, availableWidth: number, fontSize = 14): string[] {
  const lines: string[] = []
  for (const paragraph of text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')) {
    let line = ''
    let width = 0
    for (const character of paragraph) {
      const glyphWidth = fontSize * (
        /^[ ilI.,:;!|'`]$/.test(character) ? 0.55 : /^[MW@%mw]$/.test(character) ? 1.2 : /^[\x20-\x7e]$/.test(character) ? 1 : 1.3
      )
      if (line && width + glyphWidth > availableWidth) {
        lines.push(line)
        line = ''
        width = 0
      }
      line += character
      width += glyphWidth
    }
    lines.push(line)
  }
  return lines.length ? lines : ['']
}

function stackHeight(heights: number[], gap: number) {
  return heights.reduce((sum, height) => sum + height, 0) + Math.max(0, heights.length - 1) * gap
}

const layout = computed(() => {
  const groups = subjectGroups.filter(group => !isFocused.value || group.subject.id === props.filter)
  const hasLeaves = groups.some(group => group.chapters.some(chapter => expanded.value.has(chapter.key)))
  const chapterWidth = 210
  const subjectOffset = 175
  const chapterOffset = hasLeaves ? 410 : 380
  const leafOffset = 665
  const sideWidth = (hasLeaves ? leafOffset + LEAF_WIDTH / 2 : chapterOffset + chapterWidth / 2) + PAGE_PADDING
  const rootX = isFocused.value ? ROOT_RADIUS + PAGE_PADDING + 16 : sideWidth
  const width = rootX + sideWidth
  const stats = new Map(subjectStats.value.map(subject => [subject.id, subject]))

  const branches: SubjectNode[] = groups.map((group, index) => {
    const left = !isFocused.value && index % 2 === 0
    const direction = left ? -1 : 1
    const subjectX = rootX + direction * subjectOffset
    const chapterX = rootX + direction * chapterOffset
    const leafX = rootX + direction * leafOffset
    const chapters: ChapterNode[] = group.chapters.map(chapter => {
      const open = expanded.value.has(chapter.key)
      const lines = wrapText(chapter.name, chapterWidth - 52)
      const height = lines.length * LINE_HEIGHT + 34
      const leaves: LeafNode[] = open ? chapter.points.map(point => {
        const leafLines = wrapText(point.shortTitle?.trim() || point.title, LEAF_WIDTH - 52)
        return {
          point, lines: leafLines, x: leafX, y: 0, width: LEAF_WIDTH,
          height: Math.max(44, leafLines.length * LINE_HEIGHT + 24),
        }
      }) : []
      const leafStackHeight = stackHeight(leaves.map(leaf => leaf.height), LEAF_GAP)
      return {
        ...chapter, expanded: open, lines, x: chapterX, y: 0, width: chapterWidth, height,
        leafStackHeight,
        subtreeHeight: Math.max(height, leafStackHeight) + SHADOW_PADDING * 2,
        leaves,
      }
    })
    const lines = wrapText(group.subject.shortName, 122, 15)
    const height = lines.length * 22 + 38
    const chapterStackHeight = stackHeight(chapters.map(chapter => chapter.subtreeHeight), CHAPTER_GAP)
    const { total, percentage } = stats.get(group.subject.id)!
    return {
      subject: group.subject, left, x: subjectX, y: 0, width: 150, height, lines,
      occupiedHeight: Math.max(height + 64, chapterStackHeight), chapterStackHeight,
      total, percentage, chapters,
    }
  })

  const leftBranches = branches.filter(branch => branch.left)
  const rightBranches = branches.filter(branch => !branch.left)
  const leftHeight = stackHeight(leftBranches.map(branch => branch.occupiedHeight), SUBJECT_GAP)
  const rightHeight = stackHeight(rightBranches.map(branch => branch.occupiedHeight), SUBJECT_GAP)
  const height = Math.max(leftHeight, rightHeight, ROOT_HEIGHT) + PAGE_PADDING * 2

  // Each side has its own cursor. A parent sits at its allocated interval's center;
  // all descendants fit inside that interval before the next sibling is placed.
  for (const side of [leftBranches, rightBranches]) {
    const sideHeight = stackHeight(side.map(branch => branch.occupiedHeight), SUBJECT_GAP)
    let subjectTop = (height - sideHeight) / 2
    for (const branch of side) {
      branch.y = subjectTop + branch.occupiedHeight / 2
      let chapterTop = subjectTop + (branch.occupiedHeight - branch.chapterStackHeight) / 2
      for (const chapter of branch.chapters) {
        chapter.y = chapterTop + chapter.subtreeHeight / 2
        let leafTop = chapterTop + (chapter.subtreeHeight - chapter.leafStackHeight) / 2
        for (const leaf of chapter.leaves) {
          leaf.y = leafTop + leaf.height / 2
          leafTop += leaf.height + LEAF_GAP
        }
        chapterTop += chapter.subtreeHeight + CHAPTER_GAP
      }
      subjectTop += branch.occupiedHeight + SUBJECT_GAP
    }
  }
  return { width, height, root: { x: rootX, y: height / 2 }, branches }
})

const selectedSubject = computed(() => subjects.find(subject => subject.id === props.filter))
const focusHint = computed(() => !props.filter
  ? '先选择科目，再单科聚焦'
  : `${isFocused.value ? '聚焦' : '已选'}：${selectedSubject.value?.name || props.filter}`)

function curve(fromX: number, fromY: number, toX: number, toY: number) {
  const middleX = (fromX + toX) / 2
  return `M ${fromX} ${fromY} C ${middleX} ${fromY}, ${middleX} ${toY}, ${toX} ${toY}`
}
function rootPath(branch: SubjectNode) {
  const direction = branch.left ? -1 : 1
  return curve(layout.value.root.x + direction * ROOT_RADIUS, layout.value.root.y,
    branch.x - direction * branch.width / 2, branch.y)
}
function chapterPath(branch: SubjectNode, chapter: ChapterNode) {
  const direction = branch.left ? -1 : 1
  return curve(branch.x + direction * branch.width / 2, branch.y,
    chapter.x - direction * chapter.width / 2, chapter.y)
}
function leafPath(branch: SubjectNode, chapter: ChapterNode, leaf: LeafNode) {
  const direction = branch.left ? -1 : 1
  return curve(chapter.x + direction * chapter.width / 2, chapter.y,
    leaf.x - direction * leaf.width / 2, leaf.y)
}
function subjectLabel(branch: SubjectNode) {
  return `${branch.subject.name}，${branch.total} 个知识点，已掌握 ${branch.percentage}%，${props.filter === branch.subject.id ? '已选中，点击清除筛选' : '点击筛选科目'}（章节保持显示）`
}
function chapterLabel(branch: SubjectNode, chapter: ChapterNode) {
  const mastered = chapter.points.filter(point => getProgress(point.id).status === 'mastered').length
  const learning = chapter.points.filter(point => getProgress(point.id).status === 'learning').length
  return `${branch.subject.name}，${chapter.name}，${chapter.points.length} 个知识点，${chapter.expanded ? '已展开，点击收起' : '已收起，点击展开'}，已掌握 ${mastered} 个，学习中 ${learning} 个，没学过 ${chapter.points.length - mastered - learning} 个`
}
function leafLabel(branch: SubjectNode, leaf: LeafNode) {
  return `${leaf.point.title}，${branch.subject.name}，${leaf.point.chapter}，${statusLabels[getProgress(leaf.point.id).status]}，打开详情`
}
function chooseSubject(id: SubjectId) {
  // Shared filtering only; chapter expansion is a completely independent state.
  emit('filter', props.filter === id ? null : id)
}
function findChapter(key: string) {
  for (const branch of layout.value.branches) {
    const chapter = branch.chapters.find(item => item.key === key)
    if (chapter) return chapter
  }
}
function positionScroll(x: number, y: number) {
  const element = stage.value
  if (!element) return
  element.scrollLeft = Math.max(0, Math.min(x, element.scrollWidth - element.clientWidth))
  element.scrollTop = Math.max(0, Math.min(y, element.scrollHeight - element.clientHeight))
}
async function centerGraph() {
  await nextTick()
  const element = stage.value
  if (!element) return
  positionScroll(layout.value.root.x * zoom.value - element.clientWidth / 2,
    layout.value.root.y * zoom.value - element.clientHeight / 2)
}
async function toggleChapter(key: string) {
  const element = stage.value
  const before = findChapter(key)
  const anchor = element && before ? {
    x: before.x * zoom.value - element.scrollLeft,
    y: before.y * zoom.value - element.scrollTop,
  } : null
  const next = new Set(expanded.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expanded.value = next
  await nextTick()
  const after = findChapter(key)
  // Also accounts for switching between the compact and leaf-bearing columns.
  if (anchor && after) positionScroll(after.x * zoom.value - anchor.x, after.y * zoom.value - anchor.y)
}
function expandSubject(id: SubjectId) {
  expanded.value = new Set(subjectGroups
    .find(group => group.subject.id === id)?.chapters.map(chapter => chapter.key) ?? [])
}
async function focusSubject() {
  if (!props.filter) return
  focused.value = true
  expandSubject(props.filter)
  await centerGraph()
}
async function collapseChapters() {
  expanded.value = new Set()
  await centerGraph()
}
async function reset() {
  focused.value = false
  expanded.value = new Set()
  zoom.value = BASE_ZOOM
  emit('filter', null)
  await centerGraph()
}
async function changeZoom(delta: number) {
  const element = stage.value
  const center = element ? {
    x: (element.scrollLeft + element.clientWidth / 2) / zoom.value,
    y: (element.scrollTop + element.clientHeight / 2) / zoom.value,
  } : null
  zoom.value = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round((zoom.value + delta) * 100) / 100))
  await nextTick()
  if (center && element) positionScroll(center.x * zoom.value - element.clientWidth / 2,
    center.y * zoom.value - element.clientHeight / 2)
}
watch(() => props.filter, async id => {
  if (!focused.value) return
  if (id) expandSubject(id)
  else {
    focused.value = false
    expanded.value = new Set()
  }
  await centerGraph()
})
onMounted(() => { void centerGraph() })
</script>

<template>
  <section class="card graph-card">
    <div class="card-heading">
      <h2><Network :size="17" />408 核心知识图谱</h2>
      <span class="subtle-chip">四科联结 · 一图掌握</span>
    </div>
    <div class="graph-legend">
      <span><i class="status-dot mastered"></i>已掌握</span>
      <span><i class="status-dot learning"></i>学习中</span>
      <span><i class="status-dot new"></i>没学过</span>
    </div>
    <div class="graph-tools" role="group" aria-label="图谱显示工具">
      <div class="graph-actions">
        <button type="button" class="graph-action" :disabled="!filter" :aria-pressed="isFocused"
          :title="filter ? '仅显示所选科目，并展开其全部章节和知识点' : '请先点击图谱科目节点或科目进度卡片'" @click="isFocused ? reset() : focusSubject()">单科聚焦</button>
        <button type="button" class="graph-action" @click="reset">返回四科</button>
        <button type="button" class="graph-action" :disabled="expanded.size === 0" @click="collapseChapters">收起章节</button>
        <button v-if="filter" type="button" class="graph-action" @click="emit('filter', null)">清除筛选</button>
      </div>
      <div class="graph-zoom" role="group" aria-label="缩放与复位">
        <button type="button" aria-label="放大图谱" title="放大图谱" :disabled="zoom >= MAX_ZOOM" @click="changeZoom(0.15)"><Plus :size="16" /></button>
        <button type="button" aria-label="缩小图谱" title="缩小图谱" :disabled="zoom <= MIN_ZOOM" @click="changeZoom(-0.15)"><Minus :size="16" /></button>
        <button type="button" aria-label="居中复位图谱并收起全部章节" title="居中复位" @click="reset"><Maximize :size="15" /></button>
      </div>
      <span class="graph-focus-hint" aria-live="polite">{{ focusHint }}</span>
    </div>
    <div ref="stage" class="graph-stage" role="region" tabindex="0" aria-label="知识图谱滚动区，可横向和纵向滚动查看章节与知识点">
      <svg class="knowledge-svg" :viewBox="`0 0 ${layout.width} ${layout.height}`"
        :width="layout.width * zoom" :height="layout.height * zoom"
        :style="{ width: `${layout.width * zoom}px`, height: `${layout.height * zoom}px` }"
        :data-layout-width="layout.width" :data-layout-height="layout.height" :data-zoom="zoom"
        :data-focused="isFocused" aria-label="408 四科交互式知识图谱">
        <defs>
          <linearGradient id="root-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#20B3A0" /><stop offset="100%" stop-color="#087D74" /></linearGradient>
          <filter id="node-shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#197D71" flood-opacity="0.14" /></filter>
          <pattern id="grid-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#DDE9E6" /></pattern>
        </defs>
        <rect :width="layout.width" :height="layout.height" fill="url(#grid-dots)" opacity="0.45" />
        <g class="graph-root" role="button" tabindex="0" data-node-id="408-core" data-kind="root"
          aria-label="408 核心，返回四科、收起全部章节并居中复位" @click="reset" @keydown.enter.prevent="reset" @keydown.space.prevent="reset">
          <title>408 核心知识图谱，{{ allKnowledge.length }} 个知识点，点击返回四科、收起章节并复位</title>
          <circle :cx="layout.root.x" :cy="layout.root.y" r="86" fill="#0F9D8A" opacity="0.07" />
          <circle :cx="layout.root.x" :cy="layout.root.y" r="78" fill="#0F9D8A" opacity="0.1" />
          <circle class="root-disc" :cx="layout.root.x" :cy="layout.root.y" :r="ROOT_RADIUS" fill="url(#root-gradient)" filter="url(#node-shadow)" />
          <text :x="layout.root.x" :y="layout.root.y - 12" text-anchor="middle" fill="white" font-size="27" font-weight="700">408</text>
          <text :x="layout.root.x" :y="layout.root.y + 12" text-anchor="middle" fill="white" font-size="14" font-weight="500">计算机学科核心</text>
          <text :x="layout.root.x" :y="layout.root.y + 35" text-anchor="middle" fill="#C2F2E8" font-size="13">{{ allKnowledge.length }} 个知识点</text>
        </g>
        <g v-for="branch in layout.branches" :key="branch.subject.id" class="graph-branch" :opacity="filter && filter !== branch.subject.id ? 0.26 : 1">
          <path :d="rootPath(branch)" :stroke="branch.subject.color" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8" />
          <path v-for="chapter in branch.chapters" :key="`chapter-line-${chapter.key}`" :d="chapterPath(branch, chapter)"
            :stroke="branch.subject.color" stroke-width="2" fill="none" opacity="0.65" />
          <g class="graph-subject" role="button" tabindex="0" :data-node-id="`subject:${branch.subject.id}`" data-kind="subject"
            :data-subject="branch.subject.id" :aria-pressed="filter === branch.subject.id" :aria-label="subjectLabel(branch)"
            @click="chooseSubject(branch.subject.id)" @keydown.enter.prevent="chooseSubject(branch.subject.id)" @keydown.space.prevent="chooseSubject(branch.subject.id)">
            <title>{{ subjectLabel(branch) }}</title>
            <rect :x="branch.x - branch.width / 2" :y="branch.y - branch.height / 2" :width="branch.width" :height="branch.height" rx="10"
              :fill="branch.subject.color" filter="url(#node-shadow)" :stroke="filter === branch.subject.id ? '#065F54' : branch.subject.color" :stroke-width="filter === branch.subject.id ? 2 : 0" />
            <text class="subject-label" :x="branch.x" :y="branch.y - branch.height / 2 + 24" text-anchor="middle">
              <tspan v-for="(line, index) in branch.lines" :key="index" :x="branch.x" :dy="index === 0 ? 0 : 22">{{ line }}</tspan>
            </text>
            <text class="subject-count" :x="branch.x" :y="branch.y + branch.height / 2 - 13" text-anchor="middle">{{ branch.total }} 个知识点</text>
            <text :x="branch.x" :y="branch.y + branch.height / 2 + 22" text-anchor="middle" :fill="branch.subject.color" font-size="13">已掌握 {{ branch.percentage }}%</text>
          </g>
          <template v-for="chapter in branch.chapters" :key="chapter.key">
            <path v-for="leaf in chapter.leaves" :key="`leaf-line-${leaf.point.id}`" :d="leafPath(branch, chapter, leaf)"
              :stroke="branch.subject.color" stroke-width="1.6" fill="none" opacity="0.6" />
            <g class="graph-chapter" role="button" tabindex="0" :data-node-id="chapter.key" data-kind="chapter"
              :data-subject="branch.subject.id" :data-chapter="chapter.name" :data-subtree-height="chapter.subtreeHeight"
              :aria-expanded="chapter.expanded" :aria-label="chapterLabel(branch, chapter)"
              @click="toggleChapter(chapter.key)" @keydown.enter.prevent="toggleChapter(chapter.key)" @keydown.space.prevent="toggleChapter(chapter.key)">
              <title>{{ chapterLabel(branch, chapter) }}</title>
              <rect :x="chapter.x - chapter.width / 2" :y="chapter.y - chapter.height / 2" :width="chapter.width" :height="chapter.height" rx="9"
                :fill="branch.subject.id === 'cn' ? '#EFF8FA' : '#EEF8F5'" :stroke="branch.subject.color" stroke-opacity="0.5" filter="url(#node-shadow)" />
              <text class="chapter-label-text" :x="chapter.x - chapter.width / 2 + 14" :y="chapter.y - chapter.height / 2 + 24">
                <tspan v-for="(line, index) in chapter.lines" :key="index" :x="chapter.x - chapter.width / 2 + 14" :dy="index === 0 ? 0 : LINE_HEIGHT">{{ line }}</tspan>
              </text>
              <text class="chapter-count" :x="chapter.x - chapter.width / 2 + 14" :y="chapter.y + chapter.height / 2 - 13" :fill="branch.subject.color">{{ chapter.points.length }} 个知识点</text>
              <text :x="chapter.x + chapter.width / 2 - 18" :y="chapter.y + 5" text-anchor="middle" :fill="branch.subject.color" font-size="18" aria-hidden="true">{{ chapter.expanded ? '−' : '+' }}</text>
            </g>
            <g v-for="leaf in chapter.leaves" :key="leaf.point.id" class="graph-leaf" role="button" tabindex="0"
              :data-node-id="`point:${leaf.point.id}`" data-kind="leaf" :data-subject="branch.subject.id"
              :data-chapter="chapter.name" :data-point-id="leaf.point.id" :aria-label="leafLabel(branch, leaf)"
              @click="emit('select', leaf.point)" @keydown.enter.prevent="emit('select', leaf.point)" @keydown.space.prevent="emit('select', leaf.point)">
              <title>{{ leafLabel(branch, leaf) }}</title>
              <rect :x="leaf.x - leaf.width / 2" :y="leaf.y - leaf.height / 2" :width="leaf.width" :height="leaf.height" rx="7"
                :fill="branch.subject.id === 'cn' ? '#EFF8FA' : '#EEF8F5'" :stroke="branch.subject.color" stroke-opacity="0.32" filter="url(#node-shadow)" />
              <text class="leaf-label" :x="leaf.x - leaf.width / 2 + 14" :y="leaf.y - (leaf.lines.length - 1) * LINE_HEIGHT / 2 + 5">
                <tspan v-for="(line, index) in leaf.lines" :key="index" :x="leaf.x - leaf.width / 2 + 14" :dy="index === 0 ? 0 : LINE_HEIGHT">{{ line }}</tspan>
              </text>
              <circle :cx="leaf.x + leaf.width / 2 - 16" :cy="leaf.y" r="6" :fill="statusColors[getProgress(leaf.point.id).status]" />
              <path v-if="getProgress(leaf.point.id).status === 'mastered'" :d="`M ${leaf.x + leaf.width / 2 - 19} ${leaf.y} l 2 2 l 4 -4`" stroke="white" stroke-width="1.5" fill="none" />
            </g>
          </template>
        </g>
      </svg>
    </div>
    <div class="graph-footer">
      <span><MousePointer2 :size="13" />点击章节展开/收起，点击知识点查看详情；可横纵滚动</span>
      <span>{{ Math.round(zoom / BASE_ZOOM * 100) }}%</span>
    </div>
  </section>
</template>

<style scoped>
.graph-card {
  min-width: 0;
}
.card-heading,
.graph-legend,
.graph-tools,
.graph-footer {
  flex-shrink: 0;
}
.graph-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  padding: 8px 16px;
  border-bottom: 1px solid #f1f4f4;
}
.graph-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
}
.graph-action {
  padding: 5px 8px;
  border: 1px solid #dfe6e8;
  border-radius: 5px;
  background: white;
  color: #77898f;
  font-size: 10px;
  line-height: 1.4;
  white-space: nowrap;
}
.graph-action:not(:disabled):hover,
.graph-action[aria-pressed="true"] {
  color: var(--teal);
  background: #f0f8f5;
  border-color: #9dd2c8;
}
.graph-zoom {
  display: flex;
  margin-left: auto;
  border: 1px solid #dfe6e8;
  border-radius: 5px;
  background: white;
}
.graph-zoom button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: #77898f;
}
.graph-zoom button + button {
  border-left: 1px solid #e9eeef;
}
.graph-zoom button:not(:disabled):hover {
  color: var(--teal);
  background: #f0f8f5;
}
.graph-focus-hint {
  flex-basis: 100%;
  color: #8a979e;
  font-size: 10px;
  line-height: 1.4;
}
/* Override the global flex/100% canvas rules: only this region scrolls. */
.graph-stage {
  position: relative;
  display: block;
  flex: 1 1 0;
  min-width: 0;
  min-height: 0;
  width: 100%;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  overflow-anchor: none;
  scrollbar-width: thin;
  scrollbar-color: #b8d6ce #f6faf8;
  touch-action: auto;
}
.graph-stage:focus-visible {
  outline: 2px solid #0f9d8a;
  outline-offset: -2px;
}
.knowledge-svg {
  position: static;
  display: block;
  flex: none;
  max-width: none;
  max-height: none;
  margin: 0;
  overflow: hidden;
  user-select: none;
}
.graph-chapter {
  cursor: pointer;
  outline: none;
}
.graph-chapter rect {
  transition: stroke-opacity .2s, fill .2s;
}
.graph-chapter:hover rect,
.graph-chapter:focus-visible rect {
  fill: #e2f2ec;
  stroke-opacity: 1;
  stroke-width: 2;
}
.graph-leaf:focus-visible,
.graph-subject:focus-visible,
.graph-chapter:focus-visible,
.graph-root:focus-visible {
  outline: none;
}
.graph-root:focus-visible .root-disc {
  stroke: #065f54;
  stroke-width: 2;
}
.leaf-label,
.chapter-label-text {
  font-size: 14px;
  fill: #34494f;
}
.chapter-label-text {
  font-weight: 500;
}
.chapter-count {
  font-size: 12px;
}
.graph-footer {
  gap: 8px;
}
.graph-footer > span:first-child {
  min-width: 0;
  line-height: 1.6;
}
.graph-footer svg,
.graph-footer > span:last-child {
  flex-shrink: 0;
}
@media (max-width: 760px) {
  .graph-tools { padding: 6px 12px; gap: 5px; }
  .graph-actions { gap: 4px; }
  .graph-action { padding: 5px 6px; font-size: 9px; }
  .graph-zoom button { width: 25px; height: 25px; }
  .graph-focus-hint { font-size: 9px; }
}
</style>
