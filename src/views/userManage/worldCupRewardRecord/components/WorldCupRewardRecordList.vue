<script setup lang="ts">
import { Check, RefreshLeft } from '@element-plus/icons-vue'
import { WorldCupRewardGrantModeEnum, WorldCupRewardStatusEnum } from '../types'
import type {
  WorldCupRewardRecord,
  WorldCupRewardRecordQueryParams
} from '../types'
import {
  completeWorldCupAutoReward,
  completeWorldCupManualReward,
  getWorldCupRewardRecordPage,
  pendingWorldCupManualReward,
  resetWorldCupAutoReward
} from '@/api/userManage/worldCupRewardRecord'
import { ElMessageBox } from 'element-plus'
import type { PaginationProps } from '@pureadmin/table'
import dayjs from 'dayjs'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

interface SearchForm {
  businessId?: string
  periodId?: string
  countryId?: string
  userId?: string
  rewardType?: string
  grantMode?: string
  status?: string
  redeemCode?: string
  rankStart?: number | string
  rankEnd?: number | string
  time?: [string, string]
}

type RewardAction = 'complete' | 'pending' | 'resetAuto' | 'completeAuto'

const { searchColumns, tableColumns } = getPageConfig()

const defaultSearchForm = (): SearchForm => ({
  businessId: '',
  periodId: '',
  countryId: '',
  userId: '',
  rewardType: void 0,
  grantMode: void 0,
  status: void 0,
  redeemCode: '',
  rankStart: void 0,
  rankEnd: void 0,
  time: void 0
})

const searchForm = ref<SearchForm>(defaultSearchForm())

const transformParams = (params: SearchForm, pagination?: PaginationProps) => {
  const result: WorldCupRewardRecordQueryParams = {
    current: pagination?.currentPage ?? 1,
    size: pagination?.pageSize ?? 20
  }

  if (params.businessId?.trim()) {
    result.businessId = params.businessId.trim()
  }
  if (params.periodId?.trim()) {
    result.periodId = params.periodId.trim()
  }
  if (params.countryId?.trim()) {
    result.countryId = params.countryId.trim()
  }
  if (params.userId?.trim()) {
    result.userId = params.userId.trim()
  }
  if (params.rewardType) {
    result.rewardType = params.rewardType as any
  }
  if (params.grantMode) {
    result.grantMode = params.grantMode as any
  }
  if (params.status) {
    result.status = params.status as any
  }
  if (params.redeemCode?.trim()) {
    result.redeemCode = params.redeemCode.trim()
  }
  if (
    params.rankStart !== void 0 &&
    params.rankStart !== '' &&
    params.rankStart !== null
  ) {
    const rankStart = Number(params.rankStart)

    if (!Number.isNaN(rankStart)) {
      result.rankStart = rankStart
    }
  }
  if (
    params.rankEnd !== void 0 &&
    params.rankEnd !== '' &&
    params.rankEnd !== null
  ) {
    const rankEnd = Number(params.rankEnd)

    if (!Number.isNaN(rankEnd)) {
      result.rankEnd = rankEnd
    }
  }
  if (params.time?.length === 2) {
    result.createdAtStart = dayjs(params.time[0]).format('YYYY-MM-DDTHH:mm:ss')
    result.createdAtEnd = dayjs(params.time[1]).format('YYYY-MM-DDTHH:mm:ss')
  }

  return result as SearchForm
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch,
  fetchData
} = useTable<SearchForm, WorldCupRewardRecord>({
  searchParams: searchForm,
  fetchApi: getWorldCupRewardRecordPage as any,
  transformParams,
  paginationConfig: { pageSize: 20, pageSizes: [10, 20, 50, 100] },
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

const isManualReward = (row: WorldCupRewardRecord) =>
  row.grantMode === WorldCupRewardGrantModeEnum.MANUAL

const canComplete = (row: WorldCupRewardRecord) =>
  isManualReward(row) && row.status === WorldCupRewardStatusEnum.MANUAL_PENDING

const canPending = (row: WorldCupRewardRecord) =>
  isManualReward(row) && row.status === WorldCupRewardStatusEnum.MANUAL_SUCCESS

const canResetAuto = (row: WorldCupRewardRecord) =>
  row.grantMode === WorldCupRewardGrantModeEnum.AUTO &&
  [WorldCupRewardStatusEnum.FAILED, WorldCupRewardStatusEnum.GRANTING].includes(
    row.status as WorldCupRewardStatusEnum
  )

const canCompleteAuto = (row: WorldCupRewardRecord) =>
  row.grantMode === WorldCupRewardGrantModeEnum.AUTO &&
  [WorldCupRewardStatusEnum.FAILED, WorldCupRewardStatusEnum.GRANTING].includes(
    row.status as WorldCupRewardStatusEnum
  )

const hasAction = (row: WorldCupRewardRecord) =>
  canComplete(row) ||
  canPending(row) ||
  canResetAuto(row) ||
  canCompleteAuto(row)

const callAction = (action: RewardAction, row: WorldCupRewardRecord) => {
  const payload = { businessId: row.businessId || '' }

  if (action === 'complete') {
    return completeWorldCupManualReward(payload)
  }
  if (action === 'pending') {
    return pendingWorldCupManualReward(payload)
  }
  if (action === 'completeAuto') {
    return completeWorldCupAutoReward(payload)
  }
  return resetWorldCupAutoReward(payload)
}

const handleAction = async (
  action: RewardAction,
  row: WorldCupRewardRecord
) => {
  if (!row.businessId) {
    return
  }

  try {
    await ElMessageBox.confirm(
      t(`worldCupRewardRecord.actionConfirm.${action}`, {
        redeemCode: row.redeemCode || '-'
      }),
      t('worldCupRewardRecord.actionConfirm.title'),
      {
        type: ['complete', 'completeAuto'].includes(action)
          ? 'success'
          : 'warning'
      }
    )
  } catch {
    return
  }

  try {
    const res = await callAction(action, row)
    const response = res as any
    const isSuccessEnvelope =
      response?.success === true ||
      response?.resultCode === 200 ||
      response?.code === 200
    const operationSucceeded =
      response?.result === true || response?.data === true

    if (isSuccessEnvelope && operationSucceeded) {
      message(t('operation.success'), { type: 'success' })
      fetchData()
      return
    }
    message(response?.message || t('operation.failed'), { type: 'error' })
  } catch (err: any) {
    console.error(err)
    message(err?.message || t('operation.failed'), { type: 'error' })
  }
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
        :title="t('worldCupRewardRecord.title')"
        :columns="tableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="id"
            align-whole="center"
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
            <template #operation="{ row }">
              <el-space>
                <el-button
                  v-if="canComplete(row)"
                  link
                  type="success"
                  :icon="Check"
                  @click="handleAction('complete', row)"
                >
                  {{ t('worldCupRewardRecord.actions.complete') }}
                </el-button>

                <el-button
                  v-if="canPending(row)"
                  link
                  type="warning"
                  :icon="RefreshLeft"
                  @click="handleAction('pending', row)"
                >
                  {{ t('worldCupRewardRecord.actions.pending') }}
                </el-button>

                <el-button
                  v-if="canCompleteAuto(row)"
                  link
                  type="success"
                  :icon="Check"
                  @click="handleAction('completeAuto', row)"
                >
                  {{ t('worldCupRewardRecord.actions.completeAuto') }}
                </el-button>

                <el-button
                  v-if="canResetAuto(row)"
                  link
                  type="warning"
                  :icon="RefreshLeft"
                  @click="handleAction('resetAuto', row)"
                >
                  {{ t('worldCupRewardRecord.actions.resetAuto') }}
                </el-button>

                <span v-if="!hasAction(row)">-</span>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
