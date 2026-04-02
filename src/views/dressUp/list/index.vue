<script setup lang="ts">
import { type DressUpListItem, type DressUpListSearchParams } from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { ref, useTemplateRef } from 'vue'
import DressUpListModal from './components/DressUpListModal.vue'
import { getDressUpList } from '@/api/dressUp/list'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'DressUpList'
})

// 组件实例
const tableRef = ref<PureTableInstance>()
const modalRef = useTemplateRef('modal')
const searchParams = ref<DressUpListSearchParams>({})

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
  searchParams,
  fetchApi: getDressUpList
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const handleCreate = () => {
  modalRef.value.open('add')
}

const handleEdit = (row: DressUpListItem) => {
  modalRef.value.open('edit', row)
}

const handleCopy = (row: DressUpListItem) => {
  modalRef.value.open('copy', row)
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
        :title="$t('menus.dressUpList')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="handleCreate"
          />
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
          >
            <!-- 装扮预览 -->
            <template #preview="{ row }">
              <div class="flex items-center justify-center">
                <el-image
                  v-if="row.dressImg"
                  :src="row.dressImg"
                  :preview-src-list="[row.dressImg]"
                  preview-teleported
                  fit="contain"
                  style="width: 60px; height: 60px"
                  class="rounded"
                />

                <span v-else>-</span>
              </div>
            </template>

            <!-- 操作列 -->
            <template #operation="{ row }">
              <el-space>
                <CustomButton
                  preset="edit"
                  @click="handleEdit(row)"
                />

                <CustomButton
                  scene="operation"
                  type="primary"
                  @click="handleCopy(row)"
                >
                  {{ t('buttons.copy') }}
                </CustomButton>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <DressUpListModal
      ref="modal"
      @confirm="onSearch"
    />
  </div>
</template>
