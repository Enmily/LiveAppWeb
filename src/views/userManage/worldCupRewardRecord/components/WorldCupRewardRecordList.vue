<script setup lang="ts">
import { Check, RefreshLeft } from '@element-plus/icons-vue'
import type {
  RewardAction,
  WorldCupRewardRecord,
  WorldCupRewardRecordQueryParams
} from '../types'
import { WorldCupRewardGrantModeEnum, WorldCupRewardStatusEnum } from '../types'
import {
  completeWorldCupAutoReward,
  completeWorldCupManualReward,
  getWorldCupRewardRecordPage,
  pendingWorldCupManualReward,
  resetWorldCupAutoReward
} from '@/api/userManage/worldCupRewardRecord'
import { ElMessageBox } from 'element-plus'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { searchColumns, tableColumns } = getPageConfig()

const searchForm = ref<WorldCupRewardRecordQueryParams>({})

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
} = useTable<WorldCupRewardRecordQueryParams, WorldCupRewardRecord>({
  searchParams: searchForm,
  fetchApi: getWorldCupRewardRecordPage,
  transformParams: (params, pagination) => ({
    ...params,
    createdAtStart: params.time?.[0],
    createdAtEnd: params.time?.[1],
    current: pagination.currentPage,
    size: pagination.pageSize
  }),
  immediate: true
})

const handleReset = () => {
  searchForm.value = {}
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
    const response = res
    const isSuccessEnvelope =
      response?.success === true || response?.resultCode === 200
    const operationSucceeded = response?.result === true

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
