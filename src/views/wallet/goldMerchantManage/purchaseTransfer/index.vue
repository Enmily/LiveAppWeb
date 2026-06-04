<script setup lang="ts">
import {
  exportTransactionXls,
  getPurchaseTransferRecords,
  withDrawTransaction
} from '@/api/wallet/purchaseTransfer'
import { FilterParams } from './types'
import { getColumns } from './columns'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldMerchantPurchaseTransfer'
})

const { searchColumns, tableColumns } = getColumns()

const filterDefaults = (): FilterParams => ({
  hostNickname: '',
  hostId: '',
  merchantNickname: '',
  merchantId: '',
  transactionStatus: '',
  transactionType: '',
  transactionTime: null,
  startTime: '',
  endTime: ''
})
const filter = ref<FilterParams>(filterDefaults())

const handleFormatParams = (params, pagination) => {
  const p = {
    ...params,
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  for (const key in p) {
    if (!p[key] && p[key] !== 0) {
      delete p[key]
    }
  }

  if (p.transactionTime?.length) {
    const [start, end] = p.transactionTime

    delete p.transactionTime
    p.startTime = start
    p.endTime = end
  }

  return p
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  tableData,
  pagination,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange
} = useTable({
  searchParams: filter,
  fetchApi: getPurchaseTransferRecords,
  onError: () => {
    message('获取记录失败', { type: 'error' })
  },
  transformParams: handleFormatParams
})

const onReset = () => {
  filter.value = filterDefaults()
  fetchData()
}
const exportConfirmLoading = ref(false)
const onExport = () => {
  const params = handleFormatParams(filter.value, pagination.value)

  exportConfirmLoading.value = true
  exportTransactionXls(params)
    .catch(err => {
      console.error(err)
      message(t('tips.exportFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const withdrawLoading = ref(false)
const handleWithdraw = async (data: { orderId: string }) => {
  withdrawLoading.value = true

  try {
    const res = await withDrawTransaction(data)

    if (!res.success) {
      throw new Error(res.message)
    }
    message(t('tips.withdrawSuccess'), { type: 'success' })
  } catch (err) {
    console.error(err)
    message(err.message || t('tips.withdrawFailed'), { type: 'error' })
  } finally {
    withdrawLoading.value = false
    fetchData()
  }
}
</script>

<template>
  <div class="purchase-transfer-page">
    <el-card>
      <PlusSearch
        v-model="filter"
        :columns="searchColumns"
        :has-unfold="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="fetchData"
        @search="fetchData"
        @reset="onReset"
      />
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('menus.purchaseTransfer')"
        :columns="tableColumns"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            class="toolbar-button-export"
            preset="export"
            :loading="exportConfirmLoading"
            @click="onExport"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            class="table-purchase-transfer"
            min-height="50vh"
            max-height="68vh"
            align-whole="center"
            row-key="id"
            border
            :size="size"
            :data="tableData"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            :header-cell-style="headerCellStyle"
            @page-size-change="onPageSizeChange"
            @page-current-change="onPageCurrentChange"
          >
            <template #action="{ row }">
              <el-popconfirm
                v-if="row.transactionStatus === 1"
                :title="t('tips.confirmWithdraw')"
                @confirm="handleWithdraw({ orderId: row.orderId })"
              >
                <template #reference>
                  <CustomButton
                    scene="operation"
                    :loading="withdrawLoading"
                    type="danger"
                  >
                    {{ t('buttons.withdraw') }}
                  </CustomButton>
                </template>
              </el-popconfirm>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
