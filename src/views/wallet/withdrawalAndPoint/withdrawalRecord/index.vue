<script setup lang="ts">
import type {
  WithdrawalRecordSearchParams,
  WithdrawalRecordTableRow
} from './types'
import { getSearchColumns, getTableColumns } from './pageConfig'
import {
  getWithdrawalRecordOfficialRecall,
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

const handleOfficialWithdraw = (row: WithdrawalRecordTableRow) => {
  ElMessageBox.confirm(
    t('wallet.withdrawalRecord.confirmOfficialWithdraw'),
    t('wallet.withdrawalRecord.officialWithdraw'),
    {
      type: 'warning'
    }
  )
    .then(() =>
      getWithdrawalRecordOfficialRecall({
        withdrawalId: row.orderId
      })
    )
    .then(res => {
      if (res.resultCode === 1) {
        message(t('tips.operateSuccess'), {
          type: 'success'
        })
        fetchData()
      } else {
        message(res.message, { type: 'warning' })
      }
    })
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
                type="primary"
                link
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
