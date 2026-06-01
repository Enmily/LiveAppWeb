<script setup lang="ts">
import {
  exportProtectRank,
  queryProtectRankList,
  removeProtectRank
} from '@/api/anchorManage/anchorProtection'
import AddModal from './AddModal.vue'
import type { QueryProtectRankListRequest } from './types'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useProtection } from './hooks'
import { useTable } from '@/hooks/useTable'

const currentTab = ref('prime')

defineOptions({
  name: 'AnchorProtection'
})

const { searchColumns, tableColumns } = useProtection()
const searchParams = ref<QueryProtectRankListRequest>({
  anchorIdNum: undefined,
  region: undefined,
  status: undefined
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
  searchParams,
  fetchApi: async data =>
    (await queryProtectRankList({
      ...data,
      protectType: currentTab.value
    })) as any,
  onError: err => {
    console.error(err)
    message(t('tips.searchFailed'), { type: 'error' })
  },
  transformParams: (params, pagination) => ({
    ...params,
    anchorIdNum: params.anchorIdNum ? Number(params.anchorIdNum) : undefined,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  })
})

const onReset = () => {
  searchParams.value = {
    anchorIdNum: undefined,
    region: undefined,
    status: undefined
  }
  onSearch()
}

const addModalRef = ref<InstanceType<typeof AddModal>>()
const handleAdd = () => {
  addModalRef.value.show()
}
const handleDelete = async (id: string) => {
  try {
    await removeProtectRank(id)
    message(t('tips.deleteSuccess'), { type: 'success' })
  } catch (error) {
    console.error(error)
    message(t('tips.deleteFailed'), { type: 'error' })
  }
  fetchData()
}
const exportConfirmLoading = ref(false)
const handleExport = () => {
  exportConfirmLoading.value = true
  exportProtectRank(searchParams.value)
    .catch(err => {
      console.error(err)
      message(t('tips.exportFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}
</script>

<template>
  <div class="anchor-protection-page">
    <el-tabs
      v-model="currentTab"
      class="w-full"
      @tab-change="onSearch"
    >
      <el-tab-pane
        label="Prime"
        name="prime"
      />

      <el-tab-pane
        label="Star"
        name="star"
      />
    </el-tabs>

    <el-card>
      <PlusSearch
        v-model="searchParams"
        :columns="searchColumns"
        :show-number="5"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.anchorProtection')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            preset="add"
            @click="handleAdd"
          />

          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleExport"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            min-height="50vh"
            max-height="68vh"
            border
            :header-cell-style="headerCellStyle"
            align-whole="center"
            row-key="id"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #action="{ row }">
              <el-popconfirm
                :title="t('tips.confirmDelete')"
                placement="top"
                :confirm-button-text="t('buttons.confirm')"
                :cancel-button-text="t('buttons.cancel')"
                @confirm="handleDelete(row.id)"
              >
                <template #reference>
                  <CustomButton preset="delete" />
                </template>
              </el-popconfirm>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AddModal
      ref="addModalRef"
      @finish="fetchData"
    />
  </div>
</template>
