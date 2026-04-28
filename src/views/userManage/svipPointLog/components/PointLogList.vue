<script setup lang="ts">
import type { SvipPointLogRecord, SvipPointLogSearchParams } from '../types'
import {
  completeExchangeOrder,
  getPointLogList,
  markExchangeOrderFailedAndRefund
} from '@/api/userManage/pointLog'
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import { collapseLeavesToRegionCodes } from '@/utils/country'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { ElMessageBox } from 'element-plus'
import { ExchangeStatusEnum, IssueTypeEnum } from '../types'
import type { PaginationProps } from '@pureadmin/table'
import dayjs from 'dayjs'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

const { searchColumns, pointLogTableColumns } = getPageConfig()

const defaultSearchForm = (): SvipPointLogSearchParams => ({
  idNum: void 0,
  country: void 0,
  bizType: void 0,
  incomeType: void 0,
  exchangeNo: '',
  exchangeProduct: '',
  exchangeType: void 0,
  exchangeStatuses: [],
  time: void 0
})

const searchForm = ref<SvipPointLogSearchParams>(defaultSearchForm())
const countries = ref<string[][]>([])

const transformParams = (
  params: SvipPointLogSearchParams,
  pagination?: PaginationProps
) => {
  const { time, exchangeStatuses, ...rest } = params
  const result: Record<string, unknown> = {
    ...rest,
    pageNo: pagination?.currentPage ?? 1,
    pageSize: pagination?.pageSize ?? 10
  }

  if (exchangeStatuses && exchangeStatuses.length > 0) {
    result.exchangeStatuses = exchangeStatuses
  }

  if (time?.length === 2) {
    result.startTime = dayjs(time[0]).format('YYYY-MM-DDTHH:mm:ss')
    result.endTime = dayjs(time[1]).format('YYYY-MM-DDTHH:mm:ss')
  }

  return result as SvipPointLogSearchParams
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
} = useTable<SvipPointLogSearchParams, SvipPointLogRecord>({
  searchParams: searchForm,
  fetchApi: getPointLogList,
  transformParams,
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  countries.value = []
  onSearch()
}

// 流水页严格按角色限定可操作范围：
// - 只对人工单（issueType === MANUAL）允许做后台操作；
// - 自动单的「重试履约」由开发在「SVIP 兑换订单管理」页处理，本页不暴露。
const isManualRow = (row: SvipPointLogRecord) =>
  row.issueType === IssueTypeEnum.MANUAL

const canComplete = (row: SvipPointLogRecord) =>
  !!row.orderNo &&
  row.exchangeStatus === ExchangeStatusEnum.PENDING &&
  isManualRow(row)

const canMarkFailed = (row: SvipPointLogRecord) =>
  !!row.orderNo &&
  row.exchangeStatus === ExchangeStatusEnum.PENDING &&
  isManualRow(row)

const canRevoke = (row: SvipPointLogRecord) =>
  !!row.orderNo &&
  row.exchangeStatus === ExchangeStatusEnum.COMPLETED &&
  isManualRow(row)

const hasAction = (row: SvipPointLogRecord) =>
  canComplete(row) || canMarkFailed(row) || canRevoke(row)

const confirmAndCall = async (
  confirmKey: string,
  apiCall: () => Promise<{ success: boolean; message?: string }>,
  row: SvipPointLogRecord
) => {
  try {
    await ElMessageBox.confirm(
      t(confirmKey, { orderNo: row.orderNo, amount: Math.abs(row.amount ?? 0) }),
      t('svipPointLog.actionConfirm.title'),
      { type: 'warning' }
    )
  } catch {
    return
  }

  try {
    const res = await apiCall()
    if (res.success) {
      message(t('operation.success'), { type: 'success' })
      onSearch()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error: any) {
    console.error(error)
    message(error?.message || t('operation.failed'), { type: 'error' })
  }
}

const handleComplete = (row: SvipPointLogRecord) =>
  confirmAndCall(
    'svipPointLog.actionConfirm.completeManual',
    () => completeExchangeOrder({ orderNo: row.orderNo! }),
    row
  )

const handleMarkFailed = (row: SvipPointLogRecord) =>
  confirmAndCall(
    'svipPointLog.actionConfirm.markFailedManual',
    () => markExchangeOrderFailedAndRefund({ orderNo: row.orderNo! }),
    row
  )

const handleRevoke = (row: SvipPointLogRecord) =>
  confirmAndCall(
    'svipPointLog.actionConfirm.revokeManual',
    () => markExchangeOrderFailedAndRefund({ orderNo: row.orderNo! }),
    row
  )

const exchangeStatusTagType = (status?: ExchangeStatusEnum) => {
  if (status === ExchangeStatusEnum.PENDING) return 'warning'
  if (status === ExchangeStatusEnum.COMPLETED) return 'success'
  return 'info'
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
      >
        <template #plus-field-country>
          <!--
            和 SVIP 商城后台筛选保持同一套语义：把「中东全选 / 俄罗区全选」本地折叠成 AR / RU 大区码上送，
            后端 SvipPointLogAdminServiceImpl#resolveCountryCodes 会再展开成成员国家码喂给 SQL，
            前端不再需要把几十个国家码塞进请求体。CountryCascader 公共组件保持不动。
          -->
          <CountryCascader
            v-model="countries"
            label=""
            :options="COUNTRY_OPTIONS_WITHOUT_ALL"
            item-class="filter-select-country"
            item-style="width: 17rem"
            :maxTags="1"
            @change="(val: string[]) => (searchForm.country = collapseLeavesToRegionCodes(val).join(','))"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :title="t('svipPointLog.title')"
        :columns="pointLogTableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            :header-cell-style="headerCellStyle"
            row-key="logId"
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
            <template #exchangeStatus="{ row }">
              <el-tooltip
                v-if="
                  (row.exchangeStatus === ExchangeStatusEnum.PENDING ||
                    row.exchangeStatus === ExchangeStatusEnum.COMPLETED) &&
                  row.fulfillmentMessage
                "
                :content="row.fulfillmentMessage"
                placement="top"
              >
                <el-tag :type="exchangeStatusTagType(row.exchangeStatus)">
                  {{
                    row.exchangeStatusDesc ||
                    t('svipPointLog.exchangeStatus.none')
                  }}
                </el-tag>
              </el-tooltip>
              <el-tag
                v-else-if="
                  row.exchangeStatus === ExchangeStatusEnum.PENDING ||
                  row.exchangeStatus === ExchangeStatusEnum.COMPLETED
                "
                :type="exchangeStatusTagType(row.exchangeStatus)"
              >
                {{
                  row.exchangeStatusDesc ||
                  t('svipPointLog.exchangeStatus.none')
                }}
              </el-tag>
              <span v-else>
                {{
                  row.exchangeStatusDesc ||
                  t('svipPointLog.exchangeStatus.none')
                }}
              </span>
            </template>

            <template #operation="{ row }">
              <el-space>
                <CustomButton
                  v-if="canComplete(row)"
                  type="primary"
                  link
                  @click="handleComplete(row)"
                >
                  {{ t('svipPointLog.actions.complete') }}
                </CustomButton>
                <CustomButton
                  v-if="canMarkFailed(row)"
                  type="danger"
                  link
                  @click="handleMarkFailed(row)"
                >
                  {{ t('svipPointLog.actions.markFailed') }}
                </CustomButton>
                <CustomButton
                  v-if="canRevoke(row)"
                  type="danger"
                  link
                  @click="handleRevoke(row)"
                >
                  {{ t('svipPointLog.actions.revoke') }}
                </CustomButton>
                <span v-if="!hasAction(row)">-</span>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
