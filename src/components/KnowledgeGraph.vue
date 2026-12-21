<script setup lang="ts">
import { computed, ref } from 'vue'
import { Minus, Plus, Maximize, Network, MousePointer2 } from 'lucide-vue-next'
import { knowledgePoints } from '../data/knowledge'
import type { KnowledgePoint, SubjectId } from '../data/knowledge'
import { useLearning, statusColors } from '../composables/useLearning'

const props = defineProps<{ filter: SubjectId | null }>()
const emit = defineEmits<{ select: [point: KnowledgePoint]; filter: [id: SubjectId | null] }>()
const { subjectStats, getProgress } = useLearning()
const zoom = ref(1)
const pan = ref({ x: 0, y: 0 })
let drag: { x: number; y: number; ratio: number } | null = null
const collapsed = ref<SubjectId[]>([])
const positions: Record<SubjectId, { x: number; y: number; left: boolean; startY: number }> = {
  ds: { x: 326, y: 206, left: true, startY: 100 },
  os: { x: 674, y: 206, left: false, startY: 100 },
  cn: { x: 326, y: 526, left: true, startY: 420 },
  co: { x: 674, y: 526, left: false, startY: 420 },
}
const branches = computed(() => subjectStats.value.map(subject => ({
  ...subject,
  ...positions[subject.id],
  points: knowledgePoints.filter(p => p.subject === subject.id).map((point, index) => ({ ...point, x: positions[subject.id].left ? 110 : 890, y: positions[subject.id].startY + index * 53 })),
})))
function rootPath(x: number, y: number, left: boolean) {
  const startX = left ? 451 : 549
  const startY = y < 355 ? 310 : 400
  const endX = left ? x + 55 : x - 55
  return `M ${startX} ${startY} C ${left ? 418 : 582} ${startY}, ${left ? 419 : 581} ${y}, ${endX} ${y}`
}
function leafPath(x: number, y: number, leafY: number, left: boolean) {
  const from = left ? x - 55 : x + 55
  const end = left ? 194 : 806
  const control = left ? 233 : 767
  return `M ${from} ${y} C ${control} ${y}, ${control} ${leafY}, ${end} ${leafY}`
}
function toggle(id: SubjectId) {
  collapsed.value = collapsed.value.includes(id) ? collapsed.value.filter(s => s !== id) : [...collapsed.value, id]
  emit('filter', props.filter === id ? null : id)
}
function startDrag(event: PointerEvent) {
  if (zoom.value <= 1 || event.button !== 0 || (event.target as Element).closest('[role="button"]')) return
  const svg = event.currentTarget as SVGSVGElement
  const bounds = svg.getBoundingClientRect()
  drag = { x: event.clientX, y: event.clientY, ratio: Math.min(bounds.width / 1000, bounds.height / 710) }
  svg.setPointerCapture(event.pointerId)
}
function moveDrag(event: PointerEvent) {
  if (!drag) return
  pan.value.x += (event.clientX - drag.x) / drag.ratio
  pan.value.y += (event.clientY - drag.y) / drag.ratio
  drag.x = event.clientX; drag.y = event.clientY
}
function reset() { zoom.value = 1; pan.value = { x: 0, y: 0 }; collapsed.value = []; emit('filter', null) }
</script>

<template>
  <section class="card graph-card">
    <div class="card-heading">
      <h2><Network :size="17" />408 核心知识图谱</h2>
      <span class="subtle-chip">四科联结 · 一图掌握</span>
    </div>
    <div class="graph-legend"><span><i class="status-dot mastered"></i>已掌握</span><span><i class="status-dot learning"></i>学习中</span><span><i class="status-dot new"></i>没学过</span></div>
    <div class="graph-stage">
      <svg viewBox="0 0 1000 710" class="knowledge-svg" :class="{ 'panning-enabled': zoom > 1 }" aria-label="408 四科交互式知识图谱" @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="drag = null" @pointercancel="drag = null" @lostpointercapture="drag = null">
        <defs>
          <linearGradient id="root-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#20B3A0" /><stop offset="100%" stop-color="#087D74" /></linearGradient>
          <filter id="node-shadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#197D71" flood-opacity="0.14" /></filter>
          <pattern id="grid-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="#DDE9E6" /></pattern>
        </defs>
        <rect width="1000" height="710" fill="url(#grid-dots)" opacity="0.45" />
        <g :transform="`translate(${500 + pan.x} ${355 + pan.y}) scale(${zoom}) translate(-500 -355)`" class="graph-transform">
          <g v-for="branch in branches" :key="branch.id" :opacity="filter && filter !== branch.id ? 0.26 : 1" class="graph-branch">
            <path :d="rootPath(branch.x, branch.y, branch.left)" :stroke="branch.color" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8" />
            <template v-if="!collapsed.includes(branch.id)">
              <path v-for="leaf in branch.points" :key="`line-${leaf.id}`" :d="leafPath(branch.x, branch.y, leaf.y, branch.left)" :stroke="branch.color" stroke-width="1.6" fill="none" opacity="0.6" />
              <g v-for="leaf in branch.points" :key="leaf.id" class="graph-leaf" role="button" tabindex="0" :aria-label="`${leaf.title}，${getProgress(leaf.id).status === 'mastered' ? '已掌握' : getProgress(leaf.id).status === 'learning' ? '学习中' : '没学过'}`" @click="emit('select', leaf)" @keydown.enter="emit('select', leaf)" @keydown.space.prevent="emit('select', leaf)">
                <rect :x="leaf.x - 84" :y="leaf.y - 17" width="168" height="34" rx="7" :fill="branch.id === 'cn' ? '#EFF8FA' : '#EEF8F5'" :stroke="branch.color" stroke-opacity="0.32" filter="url(#node-shadow)" />
                <text :x="leaf.x - 73" :y="leaf.y + 5" class="leaf-label">{{ leaf.shortTitle }}</text>
                <circle :cx="leaf.x + 69" :cy="leaf.y" r="6" :fill="statusColors[getProgress(leaf.id).status]" />
                <path v-if="getProgress(leaf.id).status === 'mastered'" :d="`M ${leaf.x + 66} ${leaf.y} l 2 2 l 4 -4`" stroke="white" stroke-width="1.5" fill="none" />
              </g>
            </template>
            <g role="button" tabindex="0" class="graph-subject" :aria-label="`${branch.name}，${collapsed.includes(branch.id) ? '展开' : '收起'}分支`" :aria-expanded="!collapsed.includes(branch.id)" @click="toggle(branch.id)" @keydown.enter="toggle(branch.id)" @keydown.space.prevent="toggle(branch.id)">
              <rect :x="branch.x - 55" :y="branch.y - 28" width="110" height="56" rx="10" :fill="branch.color" filter="url(#node-shadow)" />
              <text :x="branch.x" :y="branch.y - 3" text-anchor="middle" class="subject-label">{{ branch.shortName }}</text>
              <text :x="branch.x" :y="branch.y + 16" text-anchor="middle" class="subject-count">{{ branch.total }} 个知识点 {{ collapsed.includes(branch.id) ? '+' : '−' }}</text>
              <text :x="branch.x" :y="branch.y + 47" text-anchor="middle" :fill="branch.color" font-size="13">已掌握 {{ branch.percentage }}%</text>
            </g>
          </g>
          <g class="graph-root" role="button" tabindex="0" aria-label="显示全部科目并居中图谱" @click="reset" @keydown.enter="reset" @keydown.space.prevent="reset">
            <circle cx="500" cy="355" r="81" fill="#0F9D8A" opacity="0.07" />
            <circle cx="500" cy="355" r="72" fill="#0F9D8A" opacity="0.1" />
            <circle cx="500" cy="355" r="65" fill="url(#root-gradient)" filter="url(#node-shadow)" />
            <text x="500" y="346" text-anchor="middle" fill="white" font-size="27" font-weight="700">408</text>
            <text x="500" y="368" text-anchor="middle" fill="white" font-size="14" font-weight="500">计算机学科核心</text>
            <text x="500" y="389" text-anchor="middle" fill="#C2F2E8" font-size="13">{{ knowledgePoints.length }} 个知识点</text>
          </g>
        </g>
      </svg>
      <div class="graph-controls"><button aria-label="放大图谱" :disabled="zoom >= 1.6" @click="zoom = Math.min(1.6, zoom + 0.15)"><Plus :size="17" /></button><button aria-label="缩小图谱" :disabled="zoom <= 0.7" @click="zoom = Math.max(0.7, zoom - 0.15)"><Minus :size="17" /></button><button aria-label="居中复位图谱" @click="reset"><Maximize :size="15" /></button></div>
    </div>
    <div class="graph-footer"><span><MousePointer2 :size="13" />{{ zoom > 1 ? '拖动空白处平移，点击知识点查看详情' : '点击知识点查看详情，点击科目收起分支' }}</span><span>{{ Math.round(zoom * 100) }}%</span></div>
  </section>
</template>
