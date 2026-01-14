<script setup lang="ts">
import type {
  WithdrawalRecordSearchParams,
  WithdrawalRecordTableRow
} from './types'
import { getSearchColumns, getTableColumns } from './pageConfig'
import {
  getWithdrawalRecordOfficialRecall,
  getWithdrawalRecordRecallPreview,
  postWithdrawalRecordPage
} from '@/api/withdrawalRecord'
import { ElMessageBox } from 'element-plus'
import { exportWithdrawalRecord } from '@/api/wallet/withdrawalRecord'
import { message } from '@/utils/message'
import { useTable } from '@/hooks/useTable'

import { t } from '@/plugins/i18n'

import { ref } from 'vue'

defineOptions({
  name: 'WithdrawalRecord'
})

const filterDefaults = (): WithdrawalRecordSearchParams => ({
  userId: undefined,
  orderId: '',
  unionName: '',
  bossId: undefined
})

const searchForm = ref<WithdrawalRecordSearchParams>(filterDefaults())
const tableRef = ref<PureTableInstance>()
const exportLoading = ref(false)

const handleFormatParams = (params, pagination) => ({
  ...params,
  pageNo: pagination.currentPage,
  pageSize: pagination.pageSize
})

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<WithdrawalRecordSearchParams, WithdrawalRecordTableRow>({
  searchParams: searchForm,
  fetchApi: postWithdrawalRecordPage,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('tips.loadListFailed'), {
      type: 'error'
    })
  }
})

const rules = {
  userId: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }],
  bossId: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  onSearch()
}

const handleExport = async () => {
  exportLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  exportWithdrawalRecord(params)
    .catch(err => {
      console.error(err)
      message(t('fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportLoading.value = false
    })
}

// 构建确认消息
const buildConfirmMessage = (
  currentPoints: number,
  withdrawalPoints: number,
  afterRecallPoints: number
) =>
  `
    <div style="line-height: 1.8;">
      <div>${t('wallet.withdrawalRecord.realtimeBalance')}: <strong>${currentPoints}</strong></div>
      <div>${t('wallet.withdrawalRecord.withdrawAmount')}: <strong>${withdrawalPoints}</strong></div>
      <div>${t('wallet.withdrawalRecord.balanceAfterChange')}: <strong>${afterRecallPoints}</strong></div>
    </div>
  `

// 执行撤回操作
const executeRecall = async (withdrawalId: string) => {
  const res = await getWithdrawalRecordOfficialRecall({
    withdrawalId
  })

  if (res.resultCode === 1) {
    message(t('tips.operateSuccess'), {
      type: 'success'
    })
    fetchData()
  } else {
    message(res.message, { type: 'warning' })
  }
}

// 处理确认后的撤回逻辑
const handleRecallConfirm = async (
  withdrawalId: string,
  canRecall: boolean
) => {
  if (!canRecall) {
    message(t('wallet.withdrawalRecord.insufficientPoints'), {
      type: 'error'
    })
    return
  }

  await executeRecall(withdrawalId)
}

// 显示确认弹窗
const showRecallConfirmDialog = (
  confirmMessage: string,
  withdrawalId: string,
  canRecall: boolean
) => {
  ElMessageBox.confirm(
    confirmMessage,
    t('wallet.withdrawalRecord.confirmTitle'),
    {
      type: 'warning',
      dangerouslyUseHTMLString: true
    }
  )
    .then(() => handleRecallConfirm(withdrawalId, canRecall))
    .catch(err => {
      if (err === 'cancel') {
        return
      }
      console.error(err)
      message(t('tips.withdrawFailed'), {
        type: 'error'
      })
    })
}

// 主函数：处理官方撤回
const handleOfficialWithdraw = async (row: WithdrawalRecordTableRow) => {
  try {
    const preview = await getWithdrawalRecordRecallPreview({
      withdrawalId: row.orderId
    })

    if (preview.resultCode !== 1) {
      message(preview.message || t('tips.withdrawFailed'), {
        type: 'error'
      })
      return
    }

    const { currentPoints, withdrawalPoints, afterRecallPoints, canRecall } =
      preview.result

    const confirmMessage = buildConfirmMessage(
      currentPoints,
      withdrawalPoints,
      afterRecallPoints
    )

    showRecallConfirmDialog(confirmMessage, row.orderId, canRecall)
  } catch (error) {
    console.error(error)
    message(t('tips.withdrawFailed'), {
      type: 'error'
    })
  }
}
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="getSearchColumns()"
        :rules="rules"
        need-validate
        label-width="auto"
        label-position="right"
        :has-unfold="false"
        :has-error-tip="false"
        @search="onSearch"
        @reset="handleReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :columns="getTableColumns()"
        :title="t('wallet.withdrawalRecord.tabTitle')"
        @refresh="fetchData"
      >
        <template #buttons>
          <el-button
            type="primary"
            :loading="exportLoading"
            @click="handleExport"
          >
            {{ t('buttons.export') }}
          </el-button>
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            border
            row-key="orderId"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            :header-cell-style="headerCellStyle"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #operation="{ row }">
              <el-button
                v-if="row.status === 1"
                type="danger"
                @click="handleOfficialWithdraw(row)"
              >
                {{ t('wallet.withdrawalRecord.officialWithdraw') }}
              </el-button>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
