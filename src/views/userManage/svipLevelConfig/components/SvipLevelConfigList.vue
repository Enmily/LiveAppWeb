<script setup lang="ts">
import type {
  SvipLevel,
  SvipLevelConfigPageRequest,
  SvipLevelConfigRecord,
  SvipLevelConfigSearchParams
} from '../types'
import type { ApiFunction } from '@/hooks/useTable'
import type { PaginationProps } from '@pureadmin/table'
import SvipLevelConfigEditModal from './SvipLevelConfigEditModal.vue'
import { getPageConfig } from '../pageConfig'
import { getSvipLevelConfigPage } from '@/api/userManage/svipLevelConfig'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { searchColumns, svipLevelConfigTableColumns } = getPageConfig()

const defaultSearchForm = (): SvipLevelConfigSearchParams => ({
  regionCode: '',
  level: void 0,
  operatorName: ''
})

const searchForm = ref<SvipLevelConfigSearchParams>(defaultSearchForm())

const transformParams = (
  params: SvipLevelConfigSearchParams,
  pagination?: PaginationProps
): SvipLevelConfigPageRequest => {
  const result: SvipLevelConfigPageRequest = {
    current: pagination?.currentPage ?? 1,
    size: pagination?.pageSize ?? 20
  }

  if (params.regionCode) {
    result.regionCode = params.regionCode
  }
  if (params.level !== null && params.level !== undefined) {
    result.level = params.level as SvipLevel
  }
  if (params.operatorName?.trim()) {
    result.operatorName = params.operatorName.trim()
  }

  return result
}

const {
  tableData,
  loading,
  loadingConfig,
  pagination,
  headerCellStyle,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<SvipLevelConfigSearchParams, SvipLevelConfigRecord>({
  searchParams: searchForm,
  fetchApi: getSvipLevelConfigPage as unknown as ApiFunction<
    SvipLevelConfigSearchParams,
    SvipLevelConfigRecord
  >,
  transformParams,
  paginationConfig: { pageSize: 20, pageSizes: [10, 20, 30, 50] },
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

const editModalRef = ref<InstanceType<typeof SvipLevelConfigEditModal>>()

const handleEdit = (row: SvipLevelConfigRecord) => {
  editModalRef.value?.open(row)
}

defineExpose({ onSearch })
</script>

<template>
  <div class="p-5">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        :has-error-tip="false"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('svipLevelConfig.title')"
        :columns="svipLevelConfigTableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="sortOrder"
            align-whole="center"
            :header-cell-style="headerCellStyle"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <CustomButton
                preset="edit"
                @click="handleEdit(row)"
              />
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <SvipLevelConfigEditModal
      ref="editModalRef"
      @ok="onSearch"
    />
  </div>
</template>
