<script setup lang="ts">
import type { GameCoinListParams, GameCoinSearchParams } from './types'
import { downloadFile, getGameCoinList } from '@/api/game/gameCoinManage'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import Export from '~icons/ep/upload'
import GameCoinImportModal from './components/GameCoinImportModal.vue'
import GameCoinModal from './components/GameCoinModal.vue'
import Import from '~icons/ep/download'
import Plus from '~icons/ep/plus'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GameCoinRecord'
})

const exportLoading = ref(false)

// 组件实例
const tableRef = ref<PureTableInstance>()
const searchParams = ref<GameCoinSearchParams>({})
const gameCoinModalRef = useTemplateRef('gameCoinModal')
const gameCoinImportModalRef = useTemplateRef('gameCoinImportModal')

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
} = useTable<GameCoinSearchParams>({
  searchParams,
  fetchApi: getGameCoinList,
  transformParams: (params: GameCoinListParams, pagination) => {
    params = {
      ...params,
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize,
      startTime: searchParams.value.timeRange?.[0],
      endTime: searchParams.value.timeRange?.[1]
    }
    delete params.timeRange
    return params
  }
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleAdd = () => {
  gameCoinModalRef.value?.open()
}

const handleExport = async () => {
  exportLoading.value = true

  const params = {
    ...searchParams.value,
    startTime: searchParams.value.timeRange?.[0],
    endTime: searchParams.value.timeRange?.[1]
  }

  downloadFile(params)
    .catch(err => {
      console.error(err)
      message(t('vipManage.messages.downloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportLoading.value = false
    })
}

const handleImport = () => {
  gameCoinImportModalRef.value.open()
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns()"
        :show-number="12"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('game.gameCoinRecord.title')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleAdd"
          >
            {{ t('buttons.add') }}
          </el-button>

          <el-button
            type="primary"
            :icon="Export"
            @click="handleExport"
          >
            {{ t('buttons.export') }}
          </el-button>

          <el-button
            type="primary"
            :icon="Import"
            @click="handleImport"
          >
            {{ t('buttons.import') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :header-cell-style="headerCellStyle"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          />
        </template>
      </PureTableBar>
    </el-card>

    <GameCoinModal
      ref="gameCoinModal"
      @confirm="onReset"
    />

    <GameCoinImportModal
      ref="gameCoinImportModal"
      @confirm="onReset"
    />
  </div>
</template>
