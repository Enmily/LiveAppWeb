<script setup lang="ts">
import { deleteConfig, queryList } from '@/api/contentManage/configList'
import ConfigModal from './components/ConfigModal.vue'
import { ListFilter } from './types'
import { getPageConfig } from './pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'ConfigList'
})

const filterDefaults = () => ({
  configName: '',
  configGroup: '',
  title: ''
})

const { searchColumns, tableColumns } = getPageConfig()
const modalForm = ref<typeof ConfigModal>()
const isEdit = ref(false)
const searchForm = ref<ListFilter>(filterDefaults())
const multipleSelection = ref<any[]>([])
const batchLoading = ref(false)

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  paginationConfig: {
    pageSize: 20,
    pageSizes: [20, 30, 50, 100]
  },
  fetchApi: queryList,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  }
})

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleEdit = row => {
  isEdit.value = true
  modalForm.value.handleEdit(row)
}

const handleAdd = () => {
  isEdit.value = false
  modalForm.value.handleAdd()
}

const handleSelectionChange = (rows: any[]) => {
  multipleSelection.value = rows
}

const handleBatchDelete = async () => {
  batchLoading.value = true
  try {
    const ids = multipleSelection.value.map(item => item.id)
    const res = await deleteConfig(ids)

    if (res.success) {
      message(res.message, { type: 'success' })
      onSearch()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    batchLoading.value = false
  }
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :has-unfold="false"
        :columns="searchColumns"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.configList')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #buttons>
          <el-button
            type="primary"
            @click="handleAdd"
          >
            {{ t('buttons.add') }}
          </el-button>

          <el-button
            v-if="multipleSelection.length"
            :loading="batchLoading"
            @click="handleBatchDelete"
          >
            {{ t('configList.batchDelete') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
            @selection-change="handleSelectionChange"
          >
            <template #operation="{ row }">
              <el-button
                link
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('buttons.edit') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <ConfigModal
      ref="modalForm"
      :isEdit="isEdit"
      :handlePageList="onSearch"
    />
  </div>
</template>
