<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Minus, Plus, Maximize, Network } from 'lucide-vue-next'
import { allKnowledge, chaptersBySubject, subjects } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { useLearning, statusLabels } from '../composables/useLearning'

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
const focusHint = computed(() => isFocused.value
  ? `已聚焦 ${selectedSubject.value?.name || props.filter}`
  : `全部 4 科，共 ${allKnowledge.length} 个知识点`)
const allExpanded = computed(() => layout.value.branches.every(branch =>
  branch.chapters.every(chapter => expanded.value.has(chapter.key))))

interface NodeTrail {
  subject: SubjectId | null
  chapter?: string
  pointId?: KnowledgePoint['id']
}
const hoveredNode = ref<NodeTrail | null>(null)
const focusedNode = ref<NodeTrail | null>(null)
const activeTrail = computed(() => hoveredNode.value ?? focusedNode.value)

// Dimming individual edges avoids multiplying descendant opacity.
function trailClass(subject: SubjectId, chapter?: string, pointId?: KnowledgePoint['id']) {
  const active = activeTrail.value
  if (!active) return ''
  return active.subject === subject
    && (chapter === undefined || active.chapter === chapter)
    && (pointId === undefined || active.pointId === pointId)
    ? 'is-highlighted' : 'is-dimmed'
}
function hoverNode(event: PointerEvent, node: NodeTrail) {
  if (event.pointerType !== 'touch' && !dragging.value) hoveredNode.value = node
}
function focusNode(node: NodeTrail) {
  hoveredNode.value = null
  focusedNode.value = node
}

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
  return `${branch.subject.name}，${branch.total} 个知识点，已掌握 ${branch.percentage}%，${props.filter === branch.subject.id ? '已聚焦，点击返回全部科目' : '点击聚焦并展开全部章节'}`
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
  emit('filter', props.filter === id ? null : id)
}
function changeSubject(event: Event) {
  const value = (event.target as HTMLSelectElement).value
  emit('filter', subjects.find(subject => subject.id === value)?.id ?? null)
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
function canvasInset() {
  const element = stage.value
  // Match the centered canvas when the SVG is smaller than the fullscreen stage.
  return {
    x: Math.max(0, (element?.clientWidth ?? 0) - layout.value.width * zoom.value) / 2,
    y: Math.max(0, (element?.clientHeight ?? 0) - layout.value.height * zoom.value) / 2,
  }
}
async function centerGraph() {
  await nextTick()
  const element = stage.value
  if (!element || !element.clientWidth || !element.clientHeight) return
  const inset = canvasInset()
  positionScroll(layout.value.root.x * zoom.value + inset.x - element.clientWidth / 2,
    layout.value.root.y * zoom.value + inset.y - element.clientHeight / 2)
}
async function toggleChapter(key: string) {
  const element = stage.value
  const before = findChapter(key)
  const inset = canvasInset()
  const anchor = element && before ? {
    x: before.x * zoom.value + inset.x - element.scrollLeft,
    y: before.y * zoom.value + inset.y - element.scrollTop,
  } : null
  const next = new Set(expanded.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expanded.value = next
  await nextTick()
  const after = findChapter(key)
  const nextInset = canvasInset()
  // Also accounts for switching between the compact and leaf-bearing columns.
  if (anchor && after) positionScroll(after.x * zoom.value + nextInset.x - anchor.x,
    after.y * zoom.value + nextInset.y - anchor.y)
}
function expandSubject(id: SubjectId) {
  expanded.value = new Set(subjectGroups
    .find(group => group.subject.id === id)?.chapters.map(chapter => chapter.key) ?? [])
}
async function expandAll() {
  expanded.value = new Set(layout.value.branches.flatMap(branch => branch.chapters.map(chapter => chapter.key)))
  await centerGraph()
}
async function collapseChapters() {
  hoveredNode.value = null
  if (focusedNode.value?.pointId !== undefined) focusedNode.value = null
  expanded.value = new Set()
  await centerGraph()
}
let zoomVersion = 0
async function resetViewport() {
  zoomVersion++
  zoom.value = BASE_ZOOM
  await centerGraph()
}
async function reset() {
  hoveredNode.value = null
  focusedNode.value = null
  focused.value = false
  expanded.value = new Set()
  emit('filter', null)
  await resetViewport()
}
async function changeZoom(delta: number, anchor?: { x: number; y: number }) {
  const element = stage.value
  const viewport = element ? anchor ?? { x: element.clientWidth / 2, y: element.clientHeight / 2 } : null
  const inset = canvasInset()
  const center = element && viewport ? {
    x: (element.scrollLeft + viewport.x - inset.x) / zoom.value,
    y: (element.scrollTop + viewport.y - inset.y) / zoom.value,
  } : null
  const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Math.round((zoom.value + delta) * 100) / 100))
  if (nextZoom === zoom.value) return
  const version = ++zoomVersion
  zoom.value = nextZoom
  await nextTick()
  if (version === zoomVersion && center && viewport && element && stage.value === element) {
    const nextInset = canvasInset()
    const target = anchor ?? { x: element.clientWidth / 2, y: element.clientHeight / 2 }
    positionScroll(center.x * zoom.value + nextInset.x - target.x,
      center.y * zoom.value + nextInset.y - target.y)
  }
}
function onWheel(event: WheelEvent) {
  const element = stage.value
  if (!element || event.deltaY === 0) return
  event.preventDefault()
  if (dragging.value) return
  const rect = element.getBoundingClientRect()
  const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1
  const delta = Math.max(-120, Math.min(120, event.deltaY * units))
  void changeZoom(zoom.value * (Math.exp(-delta * 0.0015) - 1), {
    x: event.clientX - rect.left - element.clientLeft,
    y: event.clientY - rect.top - element.clientTop,
  })
}

const dragging = ref(false)
let pan: { pointerId: number; x: number; y: number; scrollLeft: number; scrollTop: number } | null = null
let suppressClick = false
function startPan(event: PointerEvent) {
  suppressClick = false
  const element = stage.value
  if (!element || event.pointerType === 'touch' || event.button !== 0 || !event.isPrimary) return
  if (event.target instanceof Element && event.target.closest('[data-node-id]')) return
  const rect = element.getBoundingClientRect()
  if (event.clientX >= rect.left + element.clientLeft + element.clientWidth
    || event.clientY >= rect.top + element.clientTop + element.clientHeight) return
  pan = {
    pointerId: event.pointerId, x: event.clientX, y: event.clientY,
    scrollLeft: element.scrollLeft, scrollTop: element.scrollTop,
  }
  element.setPointerCapture(event.pointerId)
  element.focus({ preventScroll: true })
  event.preventDefault()
}
function movePan(event: PointerEvent) {
  if (!pan || event.pointerId !== pan.pointerId) return
  const dx = event.clientX - pan.x
  const dy = event.clientY - pan.y
  if (!dragging.value && Math.hypot(dx, dy) < 4) return
  dragging.value = true
  suppressClick = true
  hoveredNode.value = null
  positionScroll(pan.scrollLeft - dx, pan.scrollTop - dy)
  event.preventDefault()
}
function endPan(event: PointerEvent) {
  if (!pan || event.pointerId !== pan.pointerId) return
  pan = null
  dragging.value = false
  const element = stage.value
  if (element?.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
}
function guardPanClick(event: MouseEvent) {
  if (!suppressClick || event.detail === 0) return
  suppressClick = false
  event.preventDefault()
  event.stopPropagation()
}

watch(() => props.filter, async id => {
  hoveredNode.value = null
  if (focusedNode.value?.subject !== id) focusedNode.value = null
  focused.value = id !== null
  if (id) expandSubject(id)
  else expanded.value = new Set()
  await centerGraph()
}, { immediate: true })

let resizeObserver: ResizeObserver | null = null
onMounted(() => {
  void centerGraph()
  const element = stage.value
  if (!element || typeof ResizeObserver === 'undefined') return
  let wasVisible = element.clientWidth > 0 && element.clientHeight > 0
  resizeObserver = new ResizeObserver(() => {
    const visible = element.clientWidth > 0 && element.clientHeight > 0
    // A parent Tab may mount this component hidden; center when it is revealed.
    if (visible && !wasVisible) void centerGraph()
    wasVisible = visible
  })
  resizeObserver.observe(element)
})
onBeforeUnmount(() => { resizeObserver?.disconnect() })
</script>

<template>
  <section class="graph-workspace" aria-label="408 核心知识图谱工作台">
    <div class="graph-background" aria-hidden="true"></div>
    <div class="graph-tools" role="group" aria-label="图谱显示工具">
      <h2 class="graph-title"><Network :size="16" aria-hidden="true" />知识图谱</h2>
      <select class="graph-select" :value="filter ?? ''" aria-label="图谱科目筛选" @change="changeSubject">
        <option value="">全部 4 科</option>
        <option v-for="subject in subjects" :key="subject.id" :value="subject.id">{{ subject.name }}</option>
      </select>
      <div class="graph-actions">
        <button type="button" class="graph-action" :disabled="expanded.size === 0" @click="collapseChapters">收起至章节</button>
        <button type="button" class="graph-action" :disabled="allExpanded" @click="expandAll">展开全部</button>
      </div>
      <div class="graph-legend" role="list" aria-label="知识点学习状态">
        <span role="listitem"><i class="legend-dot mastered" aria-hidden="true"></i>已掌握</span>
        <span role="listitem"><i class="legend-dot learning" aria-hidden="true"></i>学习中</span>
        <span role="listitem"><i class="legend-dot new" aria-hidden="true"></i>没学过</span>
      </div>
      <span class="graph-sr-only" role="status">{{ focusHint }}</span>
    </div>
    <div ref="stage" class="graph-stage" :class="{ 'is-panning': dragging }" role="region" tabindex="0"
      aria-label="知识图谱画布，可横纵滚动，滚轮以鼠标位置缩放，拖拽空白平移，触屏滑动查看；节点可用 Enter 或空格操作"
      @wheel="onWheel" @pointerdown="startPan" @pointermove="movePan" @pointerup="endPan"
      @pointercancel="endPan" @lostpointercapture="endPan" @click.capture="guardPanClick">
      <div class="graph-canvas">
        <svg class="knowledge-svg" :viewBox="`0 0 ${layout.width} ${layout.height}`"
          :width="layout.width * zoom" :height="layout.height * zoom"
          :style="{ width: `${layout.width * zoom}px`, height: `${layout.height * zoom}px` }"
          :data-layout-width="layout.width" :data-layout-height="layout.height" :data-zoom="zoom"
          :data-focused="isFocused" aria-label="408 四科交互式知识图谱">
          <g class="graph-node graph-root" :class="{ 'is-highlighted': activeTrail !== null }" role="button" tabindex="0"
            data-node-id="408-core" data-kind="root" aria-label="408 核心，返回四科、收起全部章节并居中复位"
            @pointerenter="hoverNode($event, { subject: null })" @pointerleave="hoveredNode = null"
            @focus="focusNode({ subject: null })" @blur="focusedNode = null"
            @click="reset" @keydown.enter.prevent="reset" @keydown.space.prevent="reset">
            <title>408 核心知识图谱，{{ allKnowledge.length }} 个知识点，点击返回四科、收起章节并复位</title>
            <rect class="root-disc" :x="layout.root.x - ROOT_RADIUS" :y="layout.root.y - ROOT_RADIUS"
              :width="ROOT_RADIUS * 2" :height="ROOT_RADIUS * 2" rx="16" />
            <path class="root-emblem" aria-hidden="true"
              :d="`M ${layout.root.x} ${layout.root.y - 53} l 12 7 v 14 l -12 7 l -12 -7 v -14 Z M ${layout.root.x - 12} ${layout.root.y - 46} l 12 7 l 12 -7 M ${layout.root.x} ${layout.root.y - 39} v 14`" />
            <text class="root-title" :x="layout.root.x" :y="layout.root.y + 4" text-anchor="middle">408</text>
            <text class="root-subtitle" :x="layout.root.x" :y="layout.root.y + 27" text-anchor="middle">计算机学科核心</text>
            <text class="root-count" :x="layout.root.x" :y="layout.root.y + 48" text-anchor="middle">{{ allKnowledge.length }} 个知识点</text>
          </g>
          <g v-for="branch in layout.branches" :key="branch.subject.id" class="graph-branch"
            :style="{ '--subject': `var(--subject-${branch.subject.id})` }">
            <path class="graph-edge root-edge" :class="trailClass(branch.subject.id)" :d="rootPath(branch)" />
            <path v-for="chapter in branch.chapters" :key="`chapter-line-${chapter.key}`" class="graph-edge chapter-edge"
              :class="trailClass(branch.subject.id, chapter.key)" :d="chapterPath(branch, chapter)" />
            <g class="graph-node graph-subject" :class="trailClass(branch.subject.id)" role="button" tabindex="0"
              :data-node-id="`subject:${branch.subject.id}`" data-kind="subject" :data-subject="branch.subject.id"
              :aria-pressed="filter === branch.subject.id" :aria-label="subjectLabel(branch)"
              @pointerenter="hoverNode($event, { subject: branch.subject.id })" @pointerleave="hoveredNode = null"
              @focus="focusNode({ subject: branch.subject.id })" @blur="focusedNode = null"
              @click="chooseSubject(branch.subject.id)" @keydown.enter.prevent="chooseSubject(branch.subject.id)" @keydown.space.prevent="chooseSubject(branch.subject.id)">
              <title>{{ subjectLabel(branch) }}</title>
              <rect class="node-disc subject-disc" :x="branch.x - branch.width / 2" :y="branch.y - branch.height / 2"
                :width="branch.width" :height="branch.height" rx="16" />
              <text class="subject-label" :x="branch.x" :y="branch.y - branch.height / 2 + 24" text-anchor="middle">
                <tspan v-for="(line, index) in branch.lines" :key="index" :x="branch.x" :dy="index === 0 ? 0 : 22">{{ line }}</tspan>
              </text>
              <text class="subject-count" :x="branch.x" :y="branch.y + branch.height / 2 - 13" text-anchor="middle">{{ branch.total }} 个知识点</text>
              <text class="subject-progress" :x="branch.x" :y="branch.y + branch.height / 2 + 22" text-anchor="middle">已掌握 {{ branch.percentage }}%</text>
            </g>
            <template v-for="chapter in branch.chapters" :key="chapter.key">
              <path v-for="leaf in chapter.leaves" :key="`leaf-line-${leaf.point.id}`" class="graph-edge leaf-edge"
                :class="trailClass(branch.subject.id, chapter.key, leaf.point.id)" :d="leafPath(branch, chapter, leaf)" />
              <g class="graph-node graph-chapter" :class="trailClass(branch.subject.id, chapter.key)" role="button" tabindex="0"
                :data-node-id="chapter.key" data-kind="chapter" :data-subject="branch.subject.id"
                :data-chapter="chapter.name" :data-subtree-height="chapter.subtreeHeight"
                :aria-expanded="chapter.expanded" :aria-label="chapterLabel(branch, chapter)"
                @pointerenter="hoverNode($event, { subject: branch.subject.id, chapter: chapter.key })" @pointerleave="hoveredNode = null"
                @focus="focusNode({ subject: branch.subject.id, chapter: chapter.key })" @blur="focusedNode = null"
                @click="toggleChapter(chapter.key)" @keydown.enter.prevent="toggleChapter(chapter.key)" @keydown.space.prevent="toggleChapter(chapter.key)">
                <title>{{ chapterLabel(branch, chapter) }}</title>
                <rect class="node-disc chapter-disc" :x="chapter.x - chapter.width / 2" :y="chapter.y - chapter.height / 2"
                  :width="chapter.width" :height="chapter.height" rx="12" />
                <text class="chapter-label-text" :x="chapter.x - chapter.width / 2 + 14" :y="chapter.y - chapter.height / 2 + 24">
                  <tspan v-for="(line, index) in chapter.lines" :key="index" :x="chapter.x - chapter.width / 2 + 14" :dy="index === 0 ? 0 : LINE_HEIGHT">{{ line }}</tspan>
                </text>
                <text class="chapter-count" :x="chapter.x - chapter.width / 2 + 14" :y="chapter.y + chapter.height / 2 - 13">{{ chapter.points.length }} 个知识点</text>
                <text class="chapter-toggle" :x="chapter.x + chapter.width / 2 - 18" :y="chapter.y + 5" text-anchor="middle" aria-hidden="true">{{ chapter.expanded ? '−' : '+' }}</text>
              </g>
              <g v-for="leaf in chapter.leaves" :key="leaf.point.id" class="graph-node graph-leaf"
                :class="trailClass(branch.subject.id, chapter.key, leaf.point.id)" role="button" tabindex="0"
                :data-node-id="`point:${leaf.point.id}`" data-kind="leaf" :data-subject="branch.subject.id"
                :data-chapter="chapter.name" :data-point-id="leaf.point.id" :aria-label="leafLabel(branch, leaf)"
                @pointerenter="hoverNode($event, { subject: branch.subject.id, chapter: chapter.key, pointId: leaf.point.id })" @pointerleave="hoveredNode = null"
                @focus="focusNode({ subject: branch.subject.id, chapter: chapter.key, pointId: leaf.point.id })" @blur="focusedNode = null"
                @click="emit('select', leaf.point)" @keydown.enter.prevent="emit('select', leaf.point)" @keydown.space.prevent="emit('select', leaf.point)">
                <title>{{ leafLabel(branch, leaf) }}</title>
                <rect class="node-disc leaf-disc" :x="leaf.x - leaf.width / 2" :y="leaf.y - leaf.height / 2"
                  :width="leaf.width" :height="leaf.height" rx="12" />
                <text class="leaf-label" :x="leaf.x - leaf.width / 2 + 14" :y="leaf.y - (leaf.lines.length - 1) * LINE_HEIGHT / 2 + 5">
                  <tspan v-for="(line, index) in leaf.lines" :key="index" :x="leaf.x - leaf.width / 2 + 14" :dy="index === 0 ? 0 : LINE_HEIGHT">{{ line }}</tspan>
                </text>
                <circle class="leaf-status" :class="getProgress(leaf.point.id).status" :cx="leaf.x + leaf.width / 2 - 16" :cy="leaf.y" r="6" />
                <path v-if="getProgress(leaf.point.id).status === 'mastered'" class="leaf-check"
                  :d="`M ${leaf.x + leaf.width / 2 - 19} ${leaf.y} l 2 2 l 4 -4`" />
              </g>
            </template>
          </g>
        </svg>
      </div>
    </div>
    <p class="graph-hint">滚轮缩放 · 拖拽空白平移 · 点击章节展开</p>
    <div class="graph-zoom" role="group" aria-label="缩放与复位">
      <button type="button" aria-label="缩小图谱" title="缩小图谱" :disabled="zoom <= MIN_ZOOM" @click="changeZoom(-0.15)"><Minus :size="16" aria-hidden="true" /></button>
      <output class="graph-zoom-value" aria-label="当前缩放" aria-live="off">{{ Math.round(zoom * 100) }}%</output>
      <button type="button" aria-label="放大图谱" title="放大图谱" :disabled="zoom >= MAX_ZOOM" @click="changeZoom(0.15)"><Plus :size="16" aria-hidden="true" /></button>
      <button type="button" class="graph-reset" aria-label="居中复位图谱" title="居中复位（保留当前科目及展开状态）" @click="resetViewport"><Maximize :size="16" aria-hidden="true" /></button>
    </div>
  </section>
</template>

<style scoped>
.graph-workspace {
  position: relative;
  isolation: isolate;
  display: block;
  flex: none;
  width: 100%;
  max-width: none;
  min-width: 0;
  height: calc(100dvh - 58px);
  min-height: calc(100vh - 58px);
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 0;
  background: var(--bg);
  color: var(--text);
  box-shadow: none;
}
.graph-background {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background-image: radial-gradient(circle, color-mix(in srgb, var(--muted) 16%, transparent) 0.8px, transparent 1px);
  background-size: 24px 24px;
  background-position: 12px 12px;
  -webkit-mask-image: radial-gradient(ellipse at center, black 28%, transparent 82%);
  mask-image: radial-gradient(ellipse at center, black 28%, transparent 82%);
}
.graph-tools,
.graph-zoom {
  position: absolute;
  z-index: 3;
  box-sizing: border-box;
  border: 1px solid var(--border);
  background: var(--glass);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
}
.graph-tools {
  top: 20px;
  right: 24px;
  left: 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  width: max-content;
  max-width: calc(100% - 48px);
  margin: 0 auto;
  padding: 10px 12px;
  border-radius: 16px;
}
.graph-title {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.graph-title svg { color: var(--accent); }
.graph-select,
.graph-action {
  box-sizing: border-box;
  min-height: 36px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-soft);
  color: var(--text);
  font-family: inherit;
  font-size: 12px;
  line-height: 1.4;
  cursor: pointer;
  transition: color 200ms ease, background-color 200ms ease, border-color 200ms ease, opacity 200ms ease;
}
.graph-select {
  flex: none;
  width: 154px;
  max-width: 100%;
  padding: 8px 10px;
}
.graph-select option {
  background: var(--surface);
  color: var(--text);
}
.graph-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
}
.graph-action {
  padding: 8px 10px;
  white-space: nowrap;
}
.graph-action:not(:disabled):hover,
.graph-select:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--border));
  background: var(--surface);
  color: var(--accent);
}
.graph-action:disabled,
.graph-zoom button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.graph-select:focus-visible,
.graph-action:focus-visible,
.graph-zoom button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
.graph-legend {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 12px;
  margin: 0;
  padding: 8px 0 8px 12px;
  border-left: 1px solid var(--border);
  border-radius: 0;
  background: transparent;
  color: var(--muted);
  font-size: 11px;
  line-height: 1.4;
}
.graph-legend span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
.legend-dot {
  display: inline-block;
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
}
.legend-dot.mastered { background: var(--mastered); }
.legend-dot.learning { background: var(--learning); }
.legend-dot.new { background: var(--new); }
/* Only the stage scrolls; its centered wrapper never shrinks the SVG. */
.graph-stage {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: block;
  flex: none;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  overflow: auto;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  overscroll-behavior: contain;
  overflow-anchor: none;
  scroll-behavior: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--border) transparent;
  touch-action: auto;
  cursor: grab;
}
.graph-stage:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}
.graph-stage.is-panning,
.graph-stage.is-panning .knowledge-svg,
.graph-stage.is-panning .graph-node { cursor: grabbing; }
.graph-canvas {
  display: grid;
  place-items: center;
  width: max-content;
  height: max-content;
  min-width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}
.knowledge-svg {
  position: static;
  display: block;
  flex: none;
  min-width: 0;
  min-height: 0;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-radius: 0;
  background: transparent;
  user-select: none;
  cursor: inherit;
}
.knowledge-svg text {
  fill: var(--text);
  font-family: inherit;
  font-variant-numeric: tabular-nums;
  pointer-events: none;
}
.graph-branch { color: var(--subject); }
.graph-edge {
  fill: none;
  stroke: var(--subject);
  stroke-width: 1.25;
  stroke-linecap: round;
  opacity: 0.38;
  vector-effect: non-scaling-stroke;
  pointer-events: none;
  transition: opacity 200ms ease, stroke-width 200ms ease;
}
.root-edge { stroke-width: 1.75; opacity: 0.55; }
.leaf-edge { stroke-width: 1; opacity: 0.32; }
.graph-edge.is-highlighted { stroke-width: 2.5; opacity: 1; }
.graph-edge.is-dimmed { stroke-width: 1; opacity: 0.25; }
.graph-node {
  opacity: 1;
  outline: none;
  cursor: pointer;
  transition: opacity 200ms ease;
}
.graph-node.is-dimmed { opacity: 0.25; }
.graph-node:focus-visible { outline: none; }
.knowledge-svg .node-disc {
  fill: color-mix(in srgb, var(--subject) 4%, var(--surface));
  stroke: color-mix(in srgb, var(--subject) 25%, var(--border));
  stroke-width: 1;
  stroke-opacity: 1;
  filter: none;
  vector-effect: non-scaling-stroke;
  transition: fill 200ms ease, stroke 200ms ease, stroke-width 200ms ease;
}
.knowledge-svg .subject-disc { fill: color-mix(in srgb, var(--subject) 7%, var(--surface)); }
.knowledge-svg .leaf-disc { fill: color-mix(in srgb, var(--subject) 2%, var(--surface)); }
.knowledge-svg .graph-node.is-highlighted .node-disc,
.knowledge-svg .graph-node:hover .node-disc,
.knowledge-svg .graph-node:focus-visible .node-disc,
.knowledge-svg .graph-subject[aria-pressed="true"] .node-disc {
  fill: color-mix(in srgb, var(--subject) 7%, var(--surface));
  stroke: var(--subject);
  stroke-width: 1.6;
}
.knowledge-svg .root-disc {
  fill: var(--surface);
  stroke: var(--border);
  stroke-width: 1;
  filter: none;
  vector-effect: non-scaling-stroke;
  transition: fill 200ms ease, stroke 200ms ease, stroke-width 200ms ease;
}
.knowledge-svg .graph-root.is-highlighted .root-disc,
.knowledge-svg .graph-root:hover .root-disc,
.knowledge-svg .graph-root:focus-visible .root-disc {
  fill: var(--surface-soft);
  stroke: var(--accent);
  stroke-width: 1.6;
}
.knowledge-svg .root-emblem {
  fill: color-mix(in srgb, var(--accent) 8%, var(--surface));
  stroke: var(--accent);
  stroke-width: 1.5;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  pointer-events: none;
}
.knowledge-svg .root-title,
.knowledge-svg .subject-label,
.knowledge-svg .chapter-label-text,
.knowledge-svg .leaf-label { fill: var(--text); }
.knowledge-svg .root-subtitle,
.knowledge-svg .root-count,
.knowledge-svg .subject-count,
.knowledge-svg .chapter-count { fill: var(--muted); }
.knowledge-svg .subject-progress,
.knowledge-svg .chapter-toggle { fill: var(--subject); }
.knowledge-svg .root-title,
.knowledge-svg .root-count,
.knowledge-svg .subject-count,
.knowledge-svg .subject-progress,
.knowledge-svg .chapter-count,
.graph-zoom-value { font-family: var(--font-mono); }
.root-title { font-size: 27px; font-weight: 700; letter-spacing: -0.5px; }
.root-subtitle { font-size: 12px; }
.root-count { font-size: 11px; }
.subject-label { font-size: 15px; font-weight: 600; }
.subject-count,
.subject-progress,
.chapter-count { font-size: 12px; }
.chapter-label-text { font-size: 14px; font-weight: 500; }
.chapter-toggle { font-size: 18px; }
.leaf-label { font-size: 14px; }
.knowledge-svg .leaf-status {
  stroke: var(--surface);
  stroke-width: 1;
  pointer-events: none;
}
.knowledge-svg .leaf-status.mastered { fill: var(--mastered); }
.knowledge-svg .leaf-status.learning { fill: var(--learning); }
.knowledge-svg .leaf-status.new { fill: var(--new); }
.knowledge-svg .leaf-check {
  fill: none;
  stroke: var(--surface);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}
.graph-zoom {
  right: 24px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 2px;
  margin: 0;
  padding: 4px;
  border-radius: 999px;
}
.graph-zoom button {
  display: grid;
  flex: none;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: color 200ms ease, background-color 200ms ease, opacity 200ms ease;
}
.graph-zoom button:not(:disabled):hover {
  background: var(--surface-soft);
  color: var(--accent);
}
.graph-zoom-value {
  min-width: 52px;
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.graph-zoom .graph-reset { position: relative; margin-left: 4px; }
.graph-reset::before {
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: -4px;
  width: 1px;
  background: var(--border);
  content: '';
}
.graph-hint {
  position: absolute;
  z-index: 2;
  bottom: 34px;
  left: 24px;
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  pointer-events: none;
}
.graph-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  border: 0;
  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (max-width: 760px) {
  .graph-tools {
    top: 12px;
    right: 12px;
    left: 12px;
    gap: 8px;
    width: calc(100% - 24px);
    max-width: calc(100% - 24px);
    padding: 10px;
  }
  .graph-title { display: none; }
  .graph-select { width: 120px; padding: 8px; font-size: 11px; }
  .graph-actions { flex: 1; justify-content: flex-end; }
  .graph-action { padding: 8px; font-size: 11px; }
  .graph-legend {
    flex-basis: 100%;
    justify-content: center;
    gap: 14px;
    margin-top: 2px;
    padding: 8px 0 0;
    border-top: 1px solid var(--border);
    border-left: 0;
  }
  .graph-zoom { right: 12px; bottom: calc(12px + env(safe-area-inset-bottom, 0px)); }
  .graph-hint { display: none; }
}
@media (pointer: coarse) {
  .graph-stage { cursor: auto; }
  .graph-zoom button { width: 44px; height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .graph-node,
  .graph-edge,
  .knowledge-svg .node-disc,
  .knowledge-svg .root-disc,
  .graph-select,
  .graph-action,
  .graph-zoom button { transition: none; }
}
</style>
