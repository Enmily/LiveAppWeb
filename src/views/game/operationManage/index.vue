<script setup lang="ts">
import {
  type OperationManageItem,
  type OperationManageSearchParams
} from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
import { getOperationManageList } from '@/api/game/operationManage'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

import EditModal from './components/EditModal.vue'

defineOptions({
  name: 'GameOperationManage'
})

// 组件实例
const searchParams = ref<OperationManageSearchParams>({})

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
  fetchApi: getOperationManageList,
  transformParams: (searchParams: OperationManageSearchParams, pagination) => {
    const transformedParams = { ...searchParams }

    // 处理时间范围转换
    if (
      searchParams.timeRange &&
      Array.isArray(searchParams.timeRange) &&
      searchParams.timeRange.length === 2
    ) {
      transformedParams.startTime = searchParams.timeRange[0]
      transformedParams.endTime = searchParams.timeRange[1]
      // 删除原始的 timeRange 参数
      delete transformedParams.timeRange
    }

    return {
      ...transformedParams,
      pageNo: pagination.currentPage,
      pageSize: pagination.pageSize
    }
  }
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

const editModalRef = ref()

const handleEdit = (row: OperationManageItem) => {
  editModalRef.value?.open(row)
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
        :title="$t('menus.gameOperationManage')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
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
            <!-- 操作列 -->
            <template #operation="{ row }">
              <el-button
                v-if="row.status === 4"
                link
                type="primary"
                @click="handleEdit(row)"
              >
                {{ t('buttons.edit') }}
              </el-button>

              <el-text v-else-if="row.status === 1">
                {{ t('game.operationManage.hasDeducted') }}
              </el-text>

              <span v-else>-</span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <EditModal
      ref="editModalRef"
      @confirm="onSearch"
    />
  </div>
</template>
