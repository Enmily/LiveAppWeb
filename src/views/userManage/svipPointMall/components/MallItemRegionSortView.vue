<script setup lang="ts">
import type {
  MallItemRegionBoard,
  MallItemRegionBoardItem,
  RegionSortFocusRequest
} from '../regionSort.types'
import {
  buildRegionLayoutPayload,
  cloneBoardItems,
  hasRegionBoardChanged,
  reorderBoard,
  updateBoardItemPinned,
  updateBoardItemStatus
} from '../regionSort.utils'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import {
  getMallItemRegionBoard,
  saveMallItemRegionLayout
} from '@/api/userManage/mallItemRegion'
import {
  getRegionBoardLabel,
  getRegionBoardOptions,
  getRegionSortColumns
} from '../regionSort.pageConfig'
import { ElMessageBox } from 'element-plus'
import { MallProductTypeEnum } from '../types'
import Sortable from 'sortablejs'
import { message } from '@/utils/message'
import { pickLocaleText } from '../pageConfig'
import { t } from '@/plugins/i18n'
import { useI18n } from 'vue-i18n'

defineOptions({
  name: 'MallItemRegionSortView'
})

const props = defineProps<{
  focusRequest?: RegionSortFocusRequest | null
}>()

const { locale } = useI18n()
const regionOptions = getRegionBoardOptions()
const tableColumns = getRegionSortColumns()

const selectedRegionCode = ref('')
const loading = ref(false)
const saveLoading = ref(false)
const tableRef = ref()
const boardMeta = ref<MallItemRegionBoard | null>(null)
const board = ref<MallItemRegionBoardItem[]>([])
const originalBoard = ref<MallItemRegionBoardItem[]>([])
const lastFocusNonce = ref(0)

let sortableInstance: Sortable | null = null

const isDirty = computed(() =>
  hasRegionBoardChanged(board.value, originalBoard.value)
)

const onShelfCount = computed(
  () => board.value.filter(item => Number(item.status) === 1).length
)

const pinnedItemId = computed(() =>
  board.value.length
    ? board.value.find(item => item.isPinned)?.itemId
    : boardMeta.value?.pinnedItemId
)

const emptyText = computed(() =>
  selectedRegionCode.value
    ? t('svipPointMall.regionSorting.empty')
    : t('svipPointMall.regionSorting.selectRegionFirst')
)

const getCoverUrl = (row: MallItemRegionBoardItem) => {
  if (row.type === MallProductTypeEnum.DRESS_UP) {
    const dressImg =
      pickLocaleText(row.dressResource?.dressImgI18n, 'en') ||
      pickLocaleText(row.dressResource?.dressImgBigI18n, 'en')

    return dressImg || pickLocaleText(row.coverUrlI18n, 'en')
  }

  return pickLocaleText(row.coverUrlI18n, 'en')
}

const applyBoard = (data?: MallItemRegionBoard | null) => {
  const nextData = data ?? {
    regionCode: selectedRegionCode.value,
    items: []
  }

  boardMeta.value = nextData
  board.value = cloneBoardItems(nextData.items || [])
  originalBoard.value = cloneBoardItems(nextData.items || [])
}

const destroySortable = () => {
  sortableInstance?.destroy()
  sortableInstance = null
}

const initSortable = async () => {
  destroySortable()
  await nextTick()

  const tbody = tableRef.value?.$el?.querySelector(
    '.el-table__body-wrapper tbody'
  ) as HTMLElement | null

  if (!tbody || board.value.length === 0) {
    return
  }

  sortableInstance = Sortable.create(tbody, {
    animation: 200,
    handle: '.drag-handle',
    onEnd: ({ oldIndex, newIndex }) => {
      if (oldIndex === null || newIndex === null) {
        return
      }
      board.value = reorderBoard(board.value, oldIndex, newIndex)
    }
  })
}

const loadBoard = async (regionCode: string) => {
  if (!regionCode) {
    applyBoard({ regionCode: '', items: [] })
    return
  }

  loading.value = true
  try {
    const res = await getMallItemRegionBoard({ regionCode })

    if (!res?.success) {
      message(res?.message || t('operation.failed'), { type: 'error' })
      applyBoard({ regionCode, items: [] })
      return
    }

    applyBoard(res.result)
    await initSortable()
  } catch (error: any) {
    console.error(error)
    message(error?.message || t('operation.failed'), { type: 'error' })
    applyBoard({ regionCode, items: [] })
  } finally {
    loading.value = false
  }
}

const confirmDiscardIfNeeded = async () => {
  if (!isDirty.value) {
    return true
  }

  try {
    await ElMessageBox.confirm(
      t('svipPointMall.regionSorting.messages.confirmDiscard'),
      t('svipPointMall.regionSorting.messages.unsavedTitle'),
      {
        type: 'warning',
        confirmButtonText: t('buttons.confirm'),
        cancelButtonText: t('buttons.cancel')
      }
    )
    return true
  } catch {
    return false
  }
}

const scrollToItem = async (itemId?: number) => {
  if (!itemId) {
    return
  }

  const rowIndex = board.value.findIndex(item => item.itemId === itemId)

  if (rowIndex < 0) {
    return
  }

  await nextTick()
  const rows = tableRef.value?.$el?.querySelectorAll(
    '.el-table__body-wrapper tbody tr'
  ) as NodeListOf<HTMLElement> | undefined

  rows?.[rowIndex]?.scrollIntoView({
    block: 'center',
    behavior: 'smooth'
  })
}

const changeRegion = async (regionCode: string, focusItemId?: number) => {
  if (!regionCode) {
    selectedRegionCode.value = ''
    applyBoard({ regionCode: '', items: [] })
    destroySortable()
    return
  }

  selectedRegionCode.value = regionCode
  await loadBoard(regionCode)
  await scrollToItem(focusItemId)
}

const handleRegionChange = async (regionCode: string) => {
  if (regionCode === selectedRegionCode.value) {
    return
  }
  if (!(await confirmDiscardIfNeeded())) {
    return
  }
  await changeRegion(regionCode)
}

const handleRefresh = async () => {
  if (!selectedRegionCode.value) {
    return
  }
  if (!(await confirmDiscardIfNeeded())) {
    return
  }
  await loadBoard(selectedRegionCode.value)
}

const handleStatusChange = (itemId: number, status: number) => {
  board.value = updateBoardItemStatus(board.value, itemId, Number(status))
}

const handlePinnedChange = (itemId: number, isPinned: boolean) => {
  board.value = updateBoardItemPinned(board.value, itemId, isPinned)
}

const handleSave = async () => {
  if (!selectedRegionCode.value) {
    message(t('svipPointMall.regionSorting.messages.regionRequired'), {
      type: 'warning'
    })
    return
  }

  saveLoading.value = true
  try {
    const res = await saveMallItemRegionLayout(
      buildRegionLayoutPayload(selectedRegionCode.value, board.value)
    )

    if (!res?.success) {
      message(res?.message || t('operation.failed'), { type: 'error' })
      return
    }

    message(t('operation.success'), { type: 'success' })
    await loadBoard(selectedRegionCode.value)
  } catch (error: any) {
    console.error(error)
    message(error?.message || t('operation.failed'), { type: 'error' })
  } finally {
    saveLoading.value = false
  }
}

const applyFocusRequest = async (request?: RegionSortFocusRequest | null) => {
  if (!request?.nonce || request.nonce === lastFocusNonce.value) {
    return
  }
  lastFocusNonce.value = request.nonce

  if (!request.preferredRegionCode) {
    return
  }

  if (request.preferredRegionCode !== selectedRegionCode.value) {
    if (!(await confirmDiscardIfNeeded())) {
      return
    }
    await changeRegion(request.preferredRegionCode, request.itemId)
    return
  }

  await scrollToItem(request.itemId)
}

watch(
  () => props.focusRequest,
  request => {
    void applyFocusRequest(request)
  },
  { deep: true, immediate: true }
)

onBeforeUnmount(() => {
  destroySortable()
})
</script>

<template>
  <div class="mall-item-region-sort-view">
    <el-card>
      <div
        class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"
      >
        <div class="flex-1">
          <div class="flex flex-wrap items-center gap-3">
            <span class="text-sm text-gray-700">
              {{ t('svipPointMall.regionSorting.regionLabel') }}
            </span>

            <el-select
              :model-value="selectedRegionCode"
              class="w-[240px]"
              clearable
              filterable
              :placeholder="t('svipPointMall.regionSorting.regionPlaceholder')"
              @change="handleRegionChange"
            >
              <el-option
                v-for="item in regionOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>

          <div class="mt-3 text-sm text-gray-500">
            {{ t('svipPointMall.regionSorting.regionScopeHint') }}
          </div>
        </div>

        <div class="flex flex-wrap gap-2 text-sm">
          <el-tag type="info">
            {{
              t('svipPointMall.regionSorting.summary.currentRegion', {
                region: getRegionBoardLabel(selectedRegionCode)
              })
            }}
          </el-tag>

          <el-tag type="info">
            {{
              t('svipPointMall.regionSorting.summary.total', {
                count: board.length
              })
            }}
          </el-tag>

          <el-tag type="success">
            {{
              t('svipPointMall.regionSorting.summary.onShelf', {
                count: onShelfCount
              })
            }}
          </el-tag>

          <el-tag
            v-if="pinnedItemId"
            type="warning"
          >
            {{
              t('svipPointMall.regionSorting.summary.pinnedItem', {
                itemId: pinnedItemId
              })
            }}
          </el-tag>
        </div>
      </div>

      <div
        v-if="boardMeta?.operatorName || boardMeta?.updateTime"
        class="mt-3 text-xs text-gray-400"
      >
        {{
          t('svipPointMall.regionSorting.summary.lastUpdate', {
            operator: boardMeta?.operatorName || '-',
            time: boardMeta?.updateTime || '-'
          })
        }}
      </div>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('svipPointMall.regionSorting.title')"
        :columns="tableColumns"
        @refresh="handleRefresh"
      >
        <template #buttons>
          <CustomButton
            type="primary"
            :disabled="!selectedRegionCode || !isDirty"
            :loading="saveLoading"
            @click="handleSave"
          >
            {{ t('svipPointMall.regionSorting.buttons.save') }}
          </CustomButton>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            border
            row-key="itemId"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            :size="size"
            :data="selectedRegionCode ? board : []"
            :columns="dynamicColumns"
            :loading="loading"
            :empty-text="emptyText"
          >
            <template #dragHandle>
              <div class="flex justify-center">
                <IconifyIconOnline
                  icon="ep:rank"
                  class="drag-handle cursor-move text-lg text-primary"
                />
              </div>
            </template>

            <template #cover="{ row }">
              <el-image
                v-if="getCoverUrl(row)"
                class="h-12 w-12 rounded"
                :src="getCoverUrl(row)"
                fit="cover"
                :preview-src-list="[getCoverUrl(row)]"
                preview-teleported
              />

              <span v-else>-</span>
            </template>

            <template #name="{ row }">
              {{ pickLocaleText(row.nameI18n, locale) || '-' }}
            </template>

            <template #status="{ row }">
              <el-switch
                :model-value="row.status"
                :active-value="1"
                :inactive-value="0"
                :active-text="t('svipPointMall.shelfStatus.on')"
                :inactive-text="t('svipPointMall.shelfStatus.off')"
                inline-prompt
                @change="value => handleStatusChange(row.itemId, Number(value))"
              />
            </template>

            <template #pinned="{ row }">
              <el-switch
                :model-value="row.isPinned"
                :active-text="t('common.yes')"
                :inactive-text="t('common.no')"
                inline-prompt
                @change="
                  value => handlePinnedChange(row.itemId, Boolean(value))
                "
              />
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>

<style lang="scss" scoped>
.mall-item-region-sort-view {
  .drag-handle {
    line-height: 1;
  }
}
</style>
