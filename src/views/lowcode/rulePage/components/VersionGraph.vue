<script setup lang="ts">
import {
  IsPublishedEnum,
  IsUsedEnum,
  type RulePageContentTreeNode
} from '../types'
import { computed, nextTick, ref, watch } from 'vue'
import { t } from '@/plugins/i18n'

const props = defineProps<{
  roots: RulePageContentTreeNode[]
  selectedId?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  select: [node: RulePageContentTreeNode]
}>()

interface LayoutNode {
  id: string
  node: RulePageContentTreeNode
  row: number
  lane: number
  parentId: string | null
  childIds: string[]
}

const ROW_HEIGHT = 56
const LANE_WIDTH = 20
const GRAPH_PADDING = 10
const DOT_RADIUS = 4

const scrollRef = ref<HTMLElement>()

/** 比较大整型 id（长度优先，升序 = 时间从旧到新） */
const compareIdAsc = (a: string, b: string) => {
  if (a.length !== b.length) {
    return a.length - b.length
  }
  return a.localeCompare(b)
}

const compareIdDesc = (a: string, b: string) => -compareIdAsc(a, b)

const buildGraphLayout = (roots: RulePageContentTreeNode[]): LayoutNode[] => {
  const all: LayoutNode[] = []
  const byId = new Map<string, LayoutNode>()

  const visit = (node: RulePageContentTreeNode, parentId: string | null) => {
    const layout: LayoutNode = {
      id: node.id,
      node,
      row: 0,
      lane: 0,
      parentId,
      childIds: (node.children ?? []).map(child => child.id)
    }

    byId.set(node.id, layout)
    all.push(layout)

    for (const child of node.children ?? []) {
      visit(child, node.id)
    }
  }

  for (const root of roots) {
    visit(root, null)
  }

  if (!all.length) {
    return []
  }

  const chronological = [...all].sort((a, b) => compareIdAsc(a.id, b.id))
  let nextLane = 1

  for (const item of chronological) {
    if (!item.parentId) {
      // 多个根版本共用 lane 0，保证时间线竖向对齐
      item.lane = 0
      continue
    }

    const parent = byId.get(item.parentId)

    if (!parent) {
      item.lane = 0
      continue
    }

    const siblings = parent.childIds
      .map(id => byId.get(id)!)
      .sort((a, b) => compareIdAsc(a.id, b.id))
    const siblingIndex = siblings.findIndex(sibling => sibling.id === item.id)

    item.lane = siblingIndex === 0 ? parent.lane : nextLane
    if (siblingIndex > 0) {
      nextLane += 1
    }
  }

  const displayOrder = buildDisplayOrder(all, byId)

  for (const [index, item] of displayOrder.entries()) {
    item.row = index
  }

  return displayOrder
}

/**
 * Git 风格展示顺序：优先展示所有子版本已排入列表的节点（等价于 id 从大到小，但兼容非连续 id）
 */
const buildDisplayOrder = (
  all: LayoutNode[],
  byId: Map<string, LayoutNode>
): LayoutNode[] => {
  const remaining = new Set(all.map(item => item.id))
  const order: LayoutNode[] = []

  while (remaining.size) {
    let picked: LayoutNode | undefined

    for (const id of remaining) {
      const node = byId.get(id)!
      const pendingChildren = node.childIds.filter(childId =>
        remaining.has(childId)
      )

      if (pendingChildren.length) {
        continue
      }

      if (!picked || compareIdDesc(node.id, picked.id) < 0) {
        picked = node
      }
    }

    if (!picked) {
      break
    }

    order.push(picked)
    remaining.delete(picked.id)
  }

  for (const id of [...remaining].sort(compareIdDesc)) {
    order.push(byId.get(id)!)
  }

  return order
}

const layout = computed(() => buildGraphLayout(props.roots))

const maxLane = computed(() =>
  layout.value.length ? Math.max(...layout.value.map(item => item.lane)) : 0
)

const graphWidth = computed(
  () => GRAPH_PADDING * 2 + (maxLane.value + 1) * LANE_WIDTH
)

const graphHeight = computed(() => layout.value.length * ROW_HEIGHT)

const xPos = (lane: number) =>
  GRAPH_PADDING + lane * LANE_WIDTH + LANE_WIDTH / 2

const yCenter = (row: number) => row * ROW_HEIGHT + ROW_HEIGHT / 2

const graphPaths = computed(() => {
  const paths: string[] = []
  const nodes = layout.value
  const byId = new Map(nodes.map(item => [item.id, item]))

  for (const node of nodes) {
    if (!node.parentId) {
      continue
    }

    const parent = byId.get(node.parentId)

    if (!parent) {
      continue
    }

    const x1 = xPos(node.lane)
    const y1 = yCenter(node.row)
    const x2 = xPos(parent.lane)
    const y2 = yCenter(parent.row)

    if (node.lane === parent.lane) {
      paths.push(`M ${x1} ${y1} L ${x2} ${y2}`)
      continue
    }

    // 跨 lane 分支始终汇入真实父节点行，避免误把兄弟版本（同 lane 中间节点）当作父节点
    paths.push(`M ${x1} ${y1} L ${x1} ${y2} L ${x2} ${y2}`)
  }

  return paths
})

const scrollToSelected = () => {
  nextTick(() => {
    scrollRef.value
      ?.querySelector('.version-graph-row.is-active')
      ?.scrollIntoView({ block: 'nearest' })
  })
}

const isUsedVersion = (node: RulePageContentTreeNode) =>
  Number(node.isUsed) === IsUsedEnum.YES

const handleRowClick = (node: RulePageContentTreeNode) => {
  if (props.disabled) {
    return
  }

  emit('select', node)
}

watch(
  () => props.selectedId,
  () => scrollToSelected()
)

watch(
  () => props.roots,
  () => scrollToSelected(),
  { deep: true }
)

defineExpose({ scrollToSelected })
</script>

<template>
  <div
    ref="scrollRef"
    class="version-graph"
    :class="{ 'is-disabled': disabled }"
  >
    <div
      v-if="!layout.length"
      class="version-graph-empty"
    >
      {{ t('lowcodeRulePage.history.empty') }}
    </div>

    <div
      v-else
      class="version-graph-body"
      :style="{ height: `${graphHeight}px` }"
    >
      <svg
        class="version-graph-svg"
        :width="graphWidth"
        :height="graphHeight"
      >
        <path
          v-for="(path, index) in graphPaths"
          :key="`path-${index}`"
          class="version-graph-edge"
          :d="path"
        />

        <circle
          v-for="item in layout"
          :key="item.id"
          class="version-graph-dot"
          :class="{ 'is-active': item.id === selectedId }"
          :cx="xPos(item.lane)"
          :cy="yCenter(item.row)"
          :r="DOT_RADIUS"
        />
      </svg>

      <div
        v-for="item in layout"
        :key="item.id"
        class="version-graph-row"
        :class="{ 'is-active': item.id === selectedId }"
        :style="{ height: `${ROW_HEIGHT}px` }"
        @click="handleRowClick(item.node)"
      >
        <div
          class="version-graph-lane"
          :style="{ width: `${graphWidth}px` }"
        />

        <div class="version-graph-label">
          <span
            class="version-name"
            :class="{ 'is-active': item.id === selectedId }"
          >
            {{ item.node.contentName || t('lowcodeRulePage.history.unnamed') }}
          </span>

          <el-tag
            v-if="isUsedVersion(item.node)"
            type="success"
            size="small"
            effect="light"
          >
            {{ t('lowcodeRulePage.history.currentVersion') }}
          </el-tag>

          <el-tag
            v-if="item.node.isPublished === IsPublishedEnum.DRAFT"
            type="warning"
            size="small"
            effect="light"
          >
            {{ t('lowcodeRulePage.history.unpublished') }}
          </el-tag>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.version-graph {
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  &.is-disabled {
    pointer-events: none;
    cursor: not-allowed;
  }
}

.version-graph-empty {
  padding: 24px 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
  text-align: center;
}

.version-graph-body {
  position: relative;
}

.version-graph-svg {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}

.version-graph-edge {
  fill: none;
  stroke: var(--el-border-color);
  stroke-width: 2;
}

.version-graph-dot {
  fill: var(--el-bg-color);
  stroke: var(--el-border-color-dark);
  stroke-width: 2;

  &.is-active {
    fill: var(--el-color-primary);
    stroke: var(--el-color-primary);
  }
}

.version-graph-row {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  cursor: pointer;

  &:hover .version-name:not(.is-active) {
    color: var(--el-color-primary);
  }
}

.version-graph-lane {
  flex: none;
}

.version-graph-label {
  display: flex;
  flex: 1;
  gap: 6px;
  align-items: center;
  min-width: 0;
  padding-right: 8px;
}

.version-name {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 13px;
  white-space: nowrap;

  &.is-active {
    font-weight: 600;
    color: var(--el-color-primary);
  }
}
</style>
