<script setup lang="ts">
import type {
  ExchangeOrderQueryParams,
  ExchangeOrderRecord
} from '../types'
import {
  ExchangeOrderIssueTypeEnum,
  ExchangeOrderStatusEnum
} from '../types'
import {
  getExchangeOrderPage,
  markExchangeOrderFailed,
  revokeExchangeOrder,
  retryExchangeOrder
} from '@/api/userManage/exchangeOrder'
import {
  canMarkFailedSvipExchangeOrderRow,
  canRetrySvipExchangeOrderRow,
  canRevokeSvipExchangeOrderRow
} from '@/views/userManage/svipActionRules.js'
import type { PaginationProps } from '@pureadmin/table'
import { ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { getPageConfig } from '../pageConfig'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

interface SearchForm {
  orderNo?: string
  userId?: string
  itemId?: number | string
  dressId?: number | string
  issueType?: ExchangeOrderIssueTypeEnum
  status?: ExchangeOrderStatusEnum
  time?: [string, string]
}

const { searchColumns, exchangeOrderTableColumns } = getPageConfig()

const defaultSearchForm = (): SearchForm => ({
  orderNo: '',
  userId: '',
  itemId: void 0,
  dressId: void 0,
  issueType: void 0,
  status: void 0,
  time: void 0
})

const searchForm = ref<SearchForm>(defaultSearchForm())

const transformParams = (
  params: SearchForm,
  pagination?: PaginationProps
) => {
  const result: ExchangeOrderQueryParams & {
    current: number
    size: number
  } = {
    current: pagination?.currentPage ?? 1,
    size: pagination?.pageSize ?? 20
  }

  if (params.orderNo?.toString().trim()) {
    result.orderNo = params.orderNo.toString().trim()
  }
  if (params.userId?.toString().trim()) {
    result.userId = params.userId.toString().trim()
  }
  if (params.itemId !== void 0 && params.itemId !== '' && params.itemId !== null) {
    const itemIdNum = Number(params.itemId)
    if (!Number.isNaN(itemIdNum)) {
      result.itemId = itemIdNum
    }
  }
  if (
    params.dressId !== void 0 &&
    params.dressId !== '' &&
    params.dressId !== null
  ) {
    const dressIdNum = Number(params.dressId)
    if (!Number.isNaN(dressIdNum)) {
      result.dressId = dressIdNum
    }
  }
  if (params.issueType !== void 0 && params.issueType !== null) {
    result.issueType = params.issueType
  }
  if (params.status !== void 0 && params.status !== null) {
    result.status = params.status
  }
  if (params.time?.length === 2) {
    result.createTimeStart = dayjs(params.time[0]).format(
      'YYYY-MM-DDTHH:mm:ss'
    )
    result.createTimeEnd = dayjs(params.time[1]).format('YYYY-MM-DDTHH:mm:ss')
  }

  return result as unknown as SearchForm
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
} = useTable<SearchForm, ExchangeOrderRecord>({
  searchParams: searchForm,
  fetchApi: getExchangeOrderPage as any,
  transformParams,
  paginationConfig: { pageSize: 20, pageSizes: [10, 20, 50, 100] },
  immediate: true
})

const handleReset = () => {
  searchForm.value = defaultSearchForm()
  onSearch()
}

// 兑换订单管理页是「开发兜底工位」：只对【自动单卡 WAIT_MANUAL】这一种场景暴露动作。
// - 重试履约：自动单履约结果未知 / 失败时让系统再调一次下游（依赖下游幂等）
// - 标记失败并退款：开发确定下游确实没发，主动落 FAIL 并退还积分
// 人工单的「完成发放 / 撤销」全部由运营在「SVIP 积分流水」页面处理，本页不暴露入口。
type AdminAction = 'retry' | 'markFailed' | 'revoke'

const callAction = async (action: AdminAction, orderNo: string) => {
  if (action === 'retry') return retryExchangeOrder({ orderNo })
  if (action === 'revoke') return revokeExchangeOrder({ orderNo })
  return markExchangeOrderFailed({ orderNo })
}

const canRetry = (row: ExchangeOrderRecord) =>
  canRetrySvipExchangeOrderRow(row)

const canMarkFailed = (row: ExchangeOrderRecord) =>
  canMarkFailedSvipExchangeOrderRow(row)

const canRevoke = (row: ExchangeOrderRecord) =>
  canRevokeSvipExchangeOrderRow(row)

const hasAnyAction = (row: ExchangeOrderRecord) =>
  canRetry(row) || canMarkFailed(row) || canRevoke(row)

const handleAction = async (action: AdminAction, row: ExchangeOrderRecord) => {
  if (!row.orderNo) {
    return
  }
  const confirmKey = `svipExchangeOrder.actionConfirm.${action}`

  try {
    await ElMessageBox.confirm(
      t(confirmKey, { orderNo: row.orderNo, points: row.cost ?? 0 }),
      t('svipExchangeOrder.actionConfirm.title'),
      { type: 'warning' }
    )
  } catch {
    return
  }

  try {
    const res = await callAction(action, row.orderNo)
    // 撤回的业务错误（装扮已穿戴过期 / 超 72h / 退款失败等）后端用 BaseResponse.message
    // 透传文案到 admin 端：
    //   - 业务拒绝：resultCode != 200, success=false, result=false → 走 else 分支 toast message；
    //   - 服务返回 false 兜底（旧版未抛异常的边界）：result=false → 同样走 else 分支兜底；
    //   - 之前误用 res.data（后端字段名是 result）会让 result=false 也被当成功，运营无法发现失败。
    const isSuccessEnvelope = res?.success === true || res?.resultCode === 200
    const operationSucceeded = res?.result === true || res?.data === true
    if (isSuccessEnvelope && operationSucceeded) {
      message(t('operation.success'), { type: 'success' })
      fetchData()
    } else {
      message(res?.message || t('operation.failed'), { type: 'error' })
    }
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
        :title="t('svipExchangeOrder.title')"
        :columns="exchangeOrderTableColumns"
        @refresh="onSearch"
      >
        <template #default="{ size, dynamicColumns }">
          <PureTable
            border
            row-key="orderNo"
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
                <CustomButton
                  v-if="canRetry(row)"
                  type="warning"
                  link
                  @click="handleAction('retry', row)"
                >
                  {{ t('svipExchangeOrder.actions.retry') }}
                </CustomButton>
                <CustomButton
                  v-if="canMarkFailed(row)"
                  type="danger"
                  link
                  @click="handleAction('markFailed', row)"
                >
                  {{ t('svipExchangeOrder.actions.markFailed') }}
                </CustomButton>
                <CustomButton
                  v-if="canRevoke(row)"
                  type="danger"
                  link
                  @click="handleAction('revoke', row)"
                >
                  {{ t('svipExchangeOrder.actions.revoke') }}
                </CustomButton>
                <span v-if="!hasAnyAction(row)">-</span>
              </el-space>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
