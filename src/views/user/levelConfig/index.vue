<script setup lang="ts">
import type { LevelConfigFormData, LevelConfigSearchParams } from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import LevelConfigModal from './components/LevelConfigModal.vue'
import Plus from '~icons/ep/plus'
import { getLevelConfigList } from '@/api/user/levelConfig'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'LevelConfig'
})

const searchParams = ref<LevelConfigSearchParams>({
  levelType: undefined
})

const {
  tableData,
  pagination,
  loading,
  loadingConfig,
  headerCellStyle,
  fetchData,
  onSearch,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  searchParams,
  fetchApi: getLevelConfigList
})

const modalRef = useTemplateRef('modal')

const onReset = () => {
  searchParams.value = {
    levelType: undefined
  }
  onSearch()
}

const handleCreate = () => {
  modalRef.value.open('add')
}

const handleEdit = (row: LevelConfigFormData) => {
  modalRef.value.open('edit', row)
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="getSearchColumns()"
        label-position="right"
        label-width="auto"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="$t('menus.levelConfig')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleCreate"
          >
            {{ $t('buttons.add') }}
          </el-button>
        </template>

        <template v-slot="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            :size="size"
            :columns="dynamicColumns"
            :data="tableData"
            :pagination="pagination"
            :header-cell-style="headerCellStyle"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <el-button
                type="text"
                @click="handleEdit(row)"
              >
                {{ $t('buttons.edit') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>

      <LevelConfigModal
        ref="modal"
        @confirm="fetchData"
      />
    </el-card>
  </div>
</template>
