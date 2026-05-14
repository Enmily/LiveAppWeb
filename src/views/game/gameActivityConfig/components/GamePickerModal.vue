<script setup lang="ts">
import {
  type GameListItem,
  type GameListParams,
  type GameListSearchParams,
  GameStatus
} from '@/views/game/list/types'
import { computed, ref } from 'vue'

import type { PaginationProps } from '@pureadmin/table'
import { getGameList } from '@/api/game/list'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GamePickerModal'
})

const emit = defineEmits<{
  confirm: [game: GameListItem]
}>()

const visible = ref(false)
const currentRow = ref<GameListItem | null>(null)

const buildDefaultSearch = (): GameListSearchParams => ({
  status: GameStatus.ON,
  gameName: ''
})

const searchParams = ref<GameListSearchParams>(buildDefaultSearch())

const handleFormatParams = (
  params: GameListSearchParams,
  pagination?: PaginationProps
): GameListParams => ({
  ...params,
  gameName: params.gameName?.trim() || undefined,
  pageNo: pagination?.currentPage ?? 1,
  pageSize: pagination?.pageSize ?? 10
})

const {
  fetchData,
  pagination,
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  immediate: false,
  fetchApi: getGameList,
  searchParams,
  transformParams: handleFormatParams
})

const tableColumns: TableColumnList = [
  {
    label: '#',
    type: 'index',
    width: 60,
    fixed: 'left'
  },
  {
    label: t('gameActivityConfig.gameId'),
    prop: 'gameId',
    minWidth: 140
  },
  {
    label: t('gameActivityConfig.gameName'),
    prop: 'name',
    minWidth: 180
  }
]

// Element Plus 在分页切换时会以 null 触发 current-change，过滤掉以保留用户翻页前的选中状态
const onCurrentChange = (row: GameListItem | null) => {
  if (row) {
    currentRow.value = row
  }
}

// 搜索/重置会换掉 tableData，需要主动清空选中，避免出现「列表里看不到却仍显示已选」的幽灵选中
const handleSearch = () => {
  currentRow.value = null
  onSearch()
}

const onReset = () => {
  searchParams.value.gameName = ''
  handleSearch()
}

const selectedDisplay = computed(() => {
  if (!currentRow.value) {
    return t('gameActivityConfig.noGameSelected')
  }

  return t('gameActivityConfig.selectedGameTip', {
    gameId: currentRow.value.gameId,
    gameName: currentRow.value.name
  })
})

const resetState = () => {
  searchParams.value = buildDefaultSearch()
  currentRow.value = null
  pagination.value.currentPage = 1
}

const open = () => {
  visible.value = true
  fetchData()
}

const close = () => {
  visible.value = false
}

const handleConfirm = () => {
  if (!currentRow.value) {
    message(t('gameActivityConfig.pleaseSelectGame'), { type: 'warning' })
    return
  }

  emit('confirm', currentRow.value)
  close()
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="850px"
    draggable
    append-to-body
    :title="t('gameActivityConfig.addGame')"
    :close-on-click-modal="false"
    @closed="resetState"
  >
    <el-form
      inline
      label-position="right"
      label-width="auto"
      @submit.prevent
    >
      <el-form-item :label="t('gameActivityConfig.gameName')">
        <el-input
          v-model="searchParams.gameName"
          clearable
          style="width: 280px"
          :placeholder="t('common.pleaseInput')"
          @keydown.enter="handleSearch"
        />
      </el-form-item>

      <el-form-item>
        <CustomButton
          scene="search"
          type="primary"
          @click="handleSearch"
        >
          {{ t('buttons.search') }}
        </CustomButton>

        <CustomButton
          scene="search"
          @click="onReset"
        >
          {{ t('buttons.reset') }}
        </CustomButton>
      </el-form-item>
    </el-form>

    <PureTable
      class="mt-2"
      border
      row-key="id"
      align-whole="center"
      max-height="50vh"
      highlight-current-row
      :data="tableData"
      :columns="tableColumns"
      :pagination="pagination"
      :loading="loading"
      :loading-config="loadingConfig"
      :header-cell-style="headerCellStyle"
      @current-change="onCurrentChange"
      @page-current-change="onPageCurrentChange"
      @page-size-change="onPageSizeChange"
    />

    <div
      class="mt-2 selected-tip"
      role="status"
      aria-live="polite"
    >
      {{ selectedDisplay }}
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        preset="confirm"
        @click="handleConfirm"
      />
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.selected-tip {
  padding: 8px 12px;
  font-size: 13px;
  color: var(--el-text-color-regular);
  background-color: var(--el-fill-color-light);
  border-radius: 4px;
}
</style>
