<script setup lang="ts">
import LogDetailModal from './components/LogDetailModal.vue'
import { LogItem } from '../types'
import { getLogList } from '@/api/system'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useActivity } from './hook'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'SystemLog'
})

const logDetailModalRef = ref<typeof LogDetailModal>()

// const { colProps, searchColumns, tableColumns } = useActivity()
const { tableColumns } = useActivity()

// const searchForm = ref({
//   operName: ''
// })

// 使用表格钩子
const {
  loading,
  pagination,
  tableData,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  headerCellStyle
} = useTable({
  paginationConfig: {
    pageSizes: [10, 30, 50, 100]
  },
  // searchParams: searchForm,
  fetchApi: getLogList,
  onError: e => {
    console.error(e)
    message('查询操作日志列表失败', { type: 'error' })
  }
})

const handleDetail = (row: LogItem) => {
  logDetailModalRef.value.show(row)
}
</script>

<template>
  <div class="system-activity-page">
    <!-- <el-card>
      <PlusSearch
        v-model="searchForm"
        label-width="auto"
        label-position="right"
        :default-value="searchForm"
        :col-props="colProps"
        :has-unfold="false"
        :columns="searchColumns"
        @keydown.enter="onSearch"
        @search="fetchData"
        @reset="fetchData"
      />
    </el-card> -->

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.log')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            row-key="id"
            border
            align-whole="center"
            table-layout="auto"
            :loading="loading"
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :header-cell-style="headerCellStyle"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #action="{ row }">
              <CustomButton
                scene="operation"
                type="primary"
                @click="handleDetail(row)"
              >
                {{ t('field.detail') }}
              </CustomButton>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <LogDetailModal ref="logDetailModalRef" />
  </div>
</template>
