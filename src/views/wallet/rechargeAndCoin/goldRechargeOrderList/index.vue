<script setup lang="ts">
import AdminRechargeModal from './components/AdminRechargeModal.vue'

import { computed, ref, useTemplateRef } from 'vue'
import {
  downloadFile,
  queryGoldRechargeOrder
} from '@/api/wallet/goldRechargeOrderList'
import { filterEmptyParams, optionArrayToMap } from '@kiti/utils'
import type { FormItemValueType } from 'plus-pro-components'
import type { GoldRechargeOrderFilter } from './types'
import { getPageConfig } from './pageConfig'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldRecordDetail'
})

const searchForm = ref<GoldRechargeOrderFilter>({})
const tableRef = ref()
const exportConfirmLoading = ref(false)
const adminRechargeModalRef = useTemplateRef('adminRechargeModalRef')
const { payTypeOptions, searchColumns, tableColumns } = getPageConfig()
const handleFormatParams = (params, pagination) => {
  const paramsVal = {
    ...params,
    startTime: params?.chargeTime ? `${params?.chargeTime?.[0]} 00:00:00` : '',
    endTime: params?.chargeTime ? `${params?.chargeTime?.[1]} 23:59:59` : '',
    pageNo: pagination.currentPage,
    pageSize: pagination.pageSize
  }

  if (params?.orderStatus === 3) {
    paramsVal.refundStartTime = params?.refundTime
      ? `${params?.refundTime?.[0]} 00:00:00`
      : ''
    paramsVal.refundEndTime = params?.refundTime
      ? `${params?.refundTime?.[1]} 23:59:59`
      : ''
  }

  delete paramsVal.chargeTime
  delete paramsVal.refundTime

  return paramsVal
}

const {
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  tableData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable({
  searchParams: searchForm,
  fetchApi: queryGoldRechargeOrder,
  transformParams: handleFormatParams,
  onError: err => {
    console.error(err)
    message(t('wallet.goldRechargeOrderList.getRechargeListFailed'), {
      type: 'error'
    })
  }
})

const handleReset = () => {
  searchForm.value = {}
  handleSearch()
}

const handleDownload = async () => {
  exportConfirmLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  downloadFile(filterEmptyParams(params))
    .catch(err => {
      console.error(err)
      message(t('common.fileDownloadFailed'), { type: 'error' })
    })
    .finally(() => {
      exportConfirmLoading.value = false
    })
}

const rules = {
  idNum: [
    { pattern: /^\d+$/, message: t('validator.onlyNumber'), trigger: 'change' }
  ]
}

const newSearchColumns = computed(() => searchColumns)

const dynamicSearchColumns = computed(() => {
  if (searchForm.value.orderStatus === 3) {
    return [
      ...newSearchColumns.value,
      {
        label: t('wallet.goldRechargeOrderList.refundTime'),
        prop: 'refundTime',
        valueType: 'date-picker' as FormItemValueType,
        fieldProps: {
          type: 'daterange' as const,
          valueFormat: 'YYYY-MM-DD'
        }
      }
    ]
  }
  return newSearchColumns.value
})

const dynamicTableColumns = ref([...tableColumns])

// 更新表格列的函数
const updateTableColumns = () => {
  if (searchForm.value.orderStatus === 3) {
    dynamicTableColumns.value = [
      ...tableColumns,
      {
        label: t('wallet.goldRechargeOrderList.refundTime'),
        prop: 'refundTime',
        width: 160
      }
    ]
  } else {
    dynamicTableColumns.value = [...tableColumns]
  }
}

// 包装搜索函数，确保搜索时更新表格列
const handleSearch = () => {
  updateTableColumns()
  onSearch()
}

const handleAdminRecharge = () => {
  adminRechargeModalRef.value?.open()
}
</script>

<template>
  <div class="user-list-page">
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :columns="dynamicSearchColumns"
        label-width="auto"
        label-position="right"
        :hasErrorTip="false"
        @keydown.enter="onSearch"
        @search="handleSearch"
        @reset="handleReset"
      >
        <template #plus-field-chargeNum>
          <div>
            <el-input-number
              v-model="searchForm.minChargeNum"
              :placeholder="t('wallet.goldRechargeOrderList.minChargeNum')"
              style="width: 110px"
              controls-position="right"
            />

            <span style="margin: 0 5px">-</span>

            <el-input-number
              v-model="searchForm.maxChargeNum"
              :placeholder="t('wallet.goldRechargeOrderList.maxChargeNum')"
              style="width: 110px"
              controls-position="right"
            />
          </div>
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :key="dynamicTableColumns.length"
        :title="t('menus.goldRechargeOrderList')"
        :columns="dynamicTableColumns"
        @refresh="handleSearch"
      >
        <template #buttons>
          <CustomButton
            v-if="hasAuth('btn:adminRecharge')"
            scene="toolbar"
            type="success"
            @click="handleAdminRecharge"
          >
            {{ t('wallet.goldRechargeOrderList.adminRecharge') }}
          </CustomButton>

          <CustomButton
            preset="export"
            :loading="exportConfirmLoading"
            @click="handleDownload"
          />
        </template>

        <template #default="{ size, dynamicColumns }">
          <PureTable
            ref="tableRef"
            border
            :header-cell-style="headerCellStyle"
            row-key="id"
            align-whole="center"
            :data="tableData"
            :size="size"
            :columns="dynamicColumns"
            :pagination="pagination"
            :loading="loading"
            :loading-config="loadingConfig"
            @page-current-change="onPageCurrentChange"
            @page-size-change="onPageSizeChange"
          >
            <template #payType="{ row }">
              <span style="color: darkorange">
                {{ optionArrayToMap(payTypeOptions)[row.payType] || '-' }}</span
              >
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <AdminRechargeModal
      ref="adminRechargeModalRef"
      @success="handleSearch"
    />
  </div>
</template>
