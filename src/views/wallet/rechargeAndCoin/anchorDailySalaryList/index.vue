<script setup lang="ts">
import { type AnchorDailySalaryListSearchParams, GetTypeEnum } from './types'
import { getSearchColumns, getTableColumns } from './columnsConfig'
// import Download from '~icons/ep/download'
import { getAnchorDailySalaryList } from '@/api/wallet/anchorDailySalary'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'AnchorDailySalaryList'
})

// 组件实例
const tableRef = ref<PureTableInstance>()
const searchParams = ref<AnchorDailySalaryListSearchParams>({})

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
  fetchApi: getAnchorDailySalaryList
})

const onReset = () => {
  searchParams.value = {}
  onSearch()
}

// TODO: 导出功能，接口暂未提供
// const handleExport = () => {
// }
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
        :title="t('anchorDailySalary.title')"
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <!-- 后端暂未实现导出，隐藏导出按钮 -->
        <!-- <template #buttons>
          <el-button
            type="primary"
            :icon="Download"
            @click="handleExport"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template> -->

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="index"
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
  </div>
</template>
