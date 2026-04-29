<script setup lang="ts">
import type {
  SvipLevel,
  SvipLevelConfigExactRecord,
  SvipLevelConfigPageRequest,
  SvipLevelConfigRecord,
  SvipLevelConfigSearchParams,
  SvipLevelConfigViewRecord
} from '../types'

import { ALL_REGION_CODE, getPageConfig } from '../pageConfig'

import { buildSvipLevelConfigViewRecords, getUniqueRegionCodes } from '../utils'

import { computed, ref } from 'vue'

import {
  getSvipLevelConfigExactList,
  getSvipLevelConfigNextEffectiveMonth,
  getSvipLevelConfigPage
} from '@/api/userManage/svipLevelConfig'

import type { ApiFunction } from '@/hooks/useTable'
import type { PaginationProps } from '@pureadmin/table'
import SvipLevelConfigEditModal from './SvipLevelConfigEditModal.vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { searchColumns, svipLevelConfigTableColumns } = getPageConfig()

const defaultSearchForm = (): SvipLevelConfigSearchParams => ({
  regionCode: '',
  level: void 0,
  operatorName: ''
})

const searchForm = ref<SvipLevelConfigSearchParams>(defaultSearchForm())

const ruleItems = computed(() => [
  t('svipLevelConfig.rules.currentThreshold'),
  t('svipLevelConfig.rules.defaultInherit'),
  t('svipLevelConfig.rules.switchTime')
])

const transformParams = (
  params: SvipLevelConfigSearchParams,
  pagination?: PaginationProps
): SvipLevelConfigPageRequest => {
  const result: SvipLevelConfigPageRequest = {
    current: pagination?.currentPage ?? 1,
    size: pagination?.pageSize ?? 20
  }

  if (params.regionCode && params.regionCode !== ALL_REGION_CODE) {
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

const fetchSvipLevelConfigViewPage = async (
  params: SvipLevelConfigPageRequest
) => {
  const [pageRes, nextEffectiveMonthRes] = await Promise.all([
    getSvipLevelConfigPage(params),
    getSvipLevelConfigNextEffectiveMonth()
  ])

  const pageResult = pageRes.result ?? { records: [], total: 0 }
  const currentRecords = (pageResult.records ?? []) as SvipLevelConfigRecord[]
  const nextEffectiveMonth = nextEffectiveMonthRes.result ?? ''
  const nextMonthRecordsByRegion = new Map<
    string,
    SvipLevelConfigExactRecord[]
  >()

  if (currentRecords.length && nextEffectiveMonth) {
    const regionCodes = getUniqueRegionCodes(currentRecords)
    const nextMonthResponses = await Promise.all(
      regionCodes.map(regionCode =>
        getSvipLevelConfigExactList({
          regionCode,
          effectiveMonth: nextEffectiveMonth,
          fallback: false
        })
      )
    )

    regionCodes.forEach((regionCode, index) => {
      nextMonthRecordsByRegion.set(
        regionCode,
        nextMonthResponses[index].result ?? []
      )
    })
  }

  return {
    ...pageRes,
    result: {
      ...pageResult,
      records: buildSvipLevelConfigViewRecords({
        pageRecords: currentRecords,
        nextMonthRecordsByRegion,
        nextEffectiveMonth
      })
    }
  }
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
} = useTable<SvipLevelConfigSearchParams, SvipLevelConfigViewRecord>({
  searchParams: searchForm,
  fetchApi: fetchSvipLevelConfigViewPage as unknown as ApiFunction<
    SvipLevelConfigSearchParams,
    SvipLevelConfigViewRecord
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

const handleEdit = (row: SvipLevelConfigViewRecord) => {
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
      <div class="rule-block">
        <div class="rule-title">
          {{ t('svipLevelConfig.rules.title') }}
        </div>

        <ul class="rule-list">
          <li
            v-for="rule in ruleItems"
            :key="rule"
          >
            {{ rule }}
          </li>
        </ul>
      </div>

      <PureTableBar
        :title="t('svipLevelConfig.title')"
        :columns="svipLevelConfigTableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :row-key="row => row.rowKey"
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

<style lang="scss" scoped>
.rule-block {
  margin-bottom: 1rem;
  padding: 0.875rem 1rem;
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
}

.rule-title {
  margin-bottom: 0.5rem;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.rule-list {
  margin: 0;
  padding-left: 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--el-text-color-regular);
}
</style>
