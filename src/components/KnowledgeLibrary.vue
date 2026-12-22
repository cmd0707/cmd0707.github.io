<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen, X, BookOpen } from 'lucide-vue-next'
import { allKnowledge, chaptersBySubject, subjects } from '../data'
import type { KnowledgePoint, SubjectId } from '../data/types'
import { useLearning, statusLabels } from '../composables/useLearning'
import KnowledgeArticle from './KnowledgeArticle.vue'

const props = defineProps<{ point: KnowledgePoint }>()
const emit = defineEmits<{ select: [point: KnowledgePoint] }>()
const { getProgress } = useLearning()
const sidebarOpen = defineModel<boolean>('sidebarOpen', { default: false })
const mobileMedia = window.matchMedia('(max-width: 799px)')
const sidebarCollapsed = ref(false)
const sidebar = ref<HTMLElement | null>(null)
const sidebarTrigger = ref<HTMLButtonElement | null>(null)
const expanded = ref(new Set<string>([props.point.chapter]))
const chapters = computed(() => chaptersBySubject.get(props.point.subject) ?? [])
const subjectPoints = computed(() => allKnowledge.filter(point => point.subject === props.point.subject))
function switchSubject(id: SubjectId) {
  const first = allKnowledge.find(point => point.subject === id)
  if (first) emit('select', first)
}
function toggleChapter(name: string) {
  const value = new Set(expanded.value)
  if (value.has(name)) value.delete(name)
  else value.add(name)
  expanded.value = value
}
function select(point: KnowledgePoint) { emit('select', point); sidebarOpen.value = false }
function openSidebar() { sidebarCollapsed.value = false; sidebarOpen.value = mobileMedia.matches }
function closeSidebar() { sidebarOpen.value = false; void nextTick(() => sidebarTrigger.value?.focus()) }
function onBreakpointChange(event: MediaQueryListEvent) { if (!event.matches) sidebarOpen.value = false }
function sidebarKeydown(event: KeyboardEvent) {
  if (!sidebarOpen.value) return
  if (event.key === 'Escape') { event.stopPropagation(); closeSidebar() }
  if (event.key !== 'Tab') return
  const buttons = [...(sidebar.value?.querySelectorAll<HTMLButtonElement>('button') ?? [])].filter(button => button.getClientRects().length)
  const first = buttons[0], last = buttons.at(-1)
  if (event.shiftKey && (document.activeElement === first || document.activeElement === sidebar.value)) { event.preventDefault(); last?.focus() }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
}
watch(() => props.point.id, async (_, old) => {
  const previous = allKnowledge.find(point => point.id === old)
  if (previous?.subject !== props.point.subject) expanded.value = new Set()
  expanded.value = new Set([...expanded.value, props.point.chapter])
  await nextTick()
  sidebar.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
}, { immediate: true })
watch(sidebarOpen, async open => {
  if (open) { await nextTick(); sidebar.value?.focus() }
})
onMounted(() => mobileMedia.addEventListener('change', onBreakpointChange))
onBeforeUnmount(() => mobileMedia.removeEventListener('change', onBreakpointChange))
</script>

<template>
  <div class="library-layout" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
    <div v-if="sidebarOpen" class="library-sidebar-backdrop" @click="closeSidebar"></div>
    <aside ref="sidebar" class="library-sidebar" :class="{ open: sidebarOpen }" :role="sidebarOpen ? 'dialog' : undefined" :aria-modal="sidebarOpen ? true : undefined" aria-label="知识库目录" tabindex="-1" @keydown="sidebarKeydown">
      <div class="library-sidebar-heading"><span><BookOpen :size="16" />知识目录</span><button class="icon-button desktop-only" aria-label="收起知识库目录" @click="sidebarCollapsed = true"><PanelLeftClose :size="17" /></button><button class="icon-button mobile-only" aria-label="关闭知识库目录" @click="closeSidebar"><X :size="18" /></button></div>
      <div class="subject-pills" role="group" aria-label="知识库科目切换"><button v-for="subject in subjects" :key="subject.id" :data-subject="subject.id" :aria-pressed="point.subject === subject.id" :title="subject.name" @click="switchSubject(subject.id)">{{ subject.shortName }}</button></div>
      <div class="library-tree" :data-subject="point.subject">
        <section v-for="chapter in chapters" :key="chapter.name" class="library-chapter" :data-chapter="chapter.name">
          <button class="library-chapter-toggle" :aria-expanded="expanded.has(chapter.name)" @click="toggleChapter(chapter.name)"><ChevronDown v-if="expanded.has(chapter.name)" :size="13" /><ChevronRight v-else :size="13" /><span>{{ chapter.name }}</span><small>{{ chapter.points.length }}</small></button>
          <div v-if="expanded.has(chapter.name)" class="library-chapter-points"><button v-for="item in chapter.points" :key="item.id" :data-point-id="item.id" :aria-current="item.id === point.id ? 'page' : undefined" :title="item.title" @click="select(item)"><span>{{ item.shortTitle ?? item.title }}</span><i class="status-dot" :class="getProgress(item.id).status" :aria-label="statusLabels[getProgress(item.id).status]"></i></button></div>
        </section>
      </div>
      <div class="library-sidebar-footer"><span class="status-dot mastered"></span><span class="mono">{{ subjectPoints.length }}</span> 个考点 · 慢慢来，也很快</div>
    </aside>
    <div class="library-reading" :inert="sidebarOpen">
      <div class="library-reading-toolbar"><button ref="sidebarTrigger" class="secondary-button" :class="{ 'mobile-only': !sidebarCollapsed }" aria-label="打开知识库目录" @click="openSidebar"><PanelLeftOpen :size="16" />目录</button><span class="tiny-label mono">KNOWLEDGE / {{ String(subjectPoints.findIndex(item => item.id === point.id) + 1).padStart(2, '0') }}</span></div>
      <KnowledgeArticle :key="point.id" :point="point" @navigate="select" />
    </div>
  </div>
</template>
