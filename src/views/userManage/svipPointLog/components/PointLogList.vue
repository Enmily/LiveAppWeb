<script setup lang="ts">
import type { SvipPointLogRecord, SvipPointLogSearchParams } from '../types'
import {
  completeExchangeOrder,
  exportPointLog,
  getPointLogList,
  markExchangeOrderFailedAndRefund,
  revokeExchangeOrder
} from '@/api/userManage/pointLog'
import {
  canCompleteSvipPointLogRow,
  canMarkFailedSvipPointLogRow,
  canRevokeSvipPointLogRow
} from '@/views/userManage/svipActionRules.js'
import { COUNTRY_OPTIONS_WITHOUT_ALL } from '@/constants/common'
import { collapseLeavesToRegionCodes } from '@/utils/country'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { ElMessageBox } from 'element-plus'
import { ExchangeTypeEnum, IssueTypeEnum } from '../types'
import type { PaginationProps } from '@pureadmin/table'
import dayjs from 'dayjs'
import { getDisplayStatusLabel, getDisplayStatusTagType, getPageConfig } from '../pageConfig'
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
  dressId: void 0,
  exchangeType: void 0,
  displayStatuses: [],
  time: void 0
})

const searchForm = ref<SvipPointLogSearchParams>(defaultSearchForm())
const countries = ref<string[][]>([])

const transformParams = (
  params: SvipPointLogSearchParams,
  pagination?: PaginationProps
) => {
  const { time, displayStatuses, idNum, dressId, ...rest } = params
  const result: Record<string, unknown> = { ...rest }

  if (pagination) {
    result.pageNo = pagination.currentPage ?? 1
    result.pageSize = pagination.pageSize ?? 10
  }

  if (displayStatuses && displayStatuses.length > 0) {
    result.displayStatuses = displayStatuses
  }

  if (idNum !== void 0 && idNum !== null && idNum !== '') {
    const idNumNum = Number(idNum)

    if (!Number.isNaN(idNumNum)) {
      result.idNum = idNumNum
    }
  }

  if (dressId !== void 0 && dressId !== null && dressId !== '') {
    const dressIdNum = Number(dressId)

    if (!Number.isNaN(dressIdNum)) {
      result.dressId = dressIdNum
    }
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

const handleExport = async () => {
  try {
    await exportPointLog(transformParams(searchForm.value))
    message(t('operation.success'), { type: 'success' })
  } catch (error: any) {
    console.error(error)
    message(
      error?.message || t('svipPointLog.messages.exportFailed'),
      { type: 'error' }
    )
  }
}

// 流水页严格按角色限定可操作范围：
// - 只对人工单（issueType === MANUAL）允许做后台操作；
// - 自动单的「重试履约」由开发在「SVIP 兑换订单管理」页处理，本页不暴露。
const canComplete = (row: SvipPointLogRecord) =>
  canCompleteSvipPointLogRow(row)

const canMarkFailed = (row: SvipPointLogRecord) =>
  canMarkFailedSvipPointLogRow(row)

const canRevoke = (row: SvipPointLogRecord) => canRevokeSvipPointLogRow(row)

const hasAction = (row: SvipPointLogRecord) =>
  canComplete(row) || canMarkFailed(row) || canRevoke(row)

const confirmAndCall = async (
  confirmKey: string,
  apiCall: () => Promise<{
    success?: boolean
    message?: string
    result?: boolean
    resultCode?: number
  }>,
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
    // 撤回失败的业务错误（如装扮已穿戴过期、超 72h、退款失败）后端用 BaseResponse.message
    // 透传文案：admin 路径不走 i18n，message 已是中文。判定条件兼顾两层：
    //   - 信封层：success === true 或 resultCode === 200；
    //   - 业务层：result === true（service 层返回的 boolean），避免 result=false 被吞成 success toast。
    const isSuccessEnvelope = res?.success === true || res?.resultCode === 200
    const operationSucceeded = res?.result === true
    if (isSuccessEnvelope && operationSucceeded) {
      message(t('operation.success'), { type: 'success' })
      onSearch()
    } else {
      message(res?.message || t('operation.failed'), { type: 'error' })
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

// 撤回走专用 /revoke 端点：失败时后端会用 BaseResponse.message 透传后端 i18n 文案
// （如「该装扮商品用户已佩戴过期，不支持撤回」），confirmAndCall 内部已做透传，
// 这里只需要选对二次确认文案即可。
//
// 文案分流策略（按"会发生什么"维度选最贴切文案，避免误导）：
//   1) 人工单（issueType === MANUAL）→ revokeManual：提示运营线下回收权益；
//   2) 自动单 + 装扮（exchangeType === DRESS_UP）→ revokeAutoDress：提示系统会反向扣减装扮有效期；
//   3) 自动单 + 非装扮（如 POINT_ACCUMULATE_RESET 主页积分清空）→ revokeAutoOther：泛化文案，
//      不再硬贴"装扮"字眼，避免运营误以为只对装扮单生效。
const resolveRevokeConfirmKey = (row: SvipPointLogRecord): string => {
  if (row.issueType === IssueTypeEnum.MANUAL) {
    return 'svipPointLog.actionConfirm.revokeManual'
  }
  if (row.exchangeType === ExchangeTypeEnum.DRESS_UP) {
    return 'svipPointLog.actionConfirm.revokeAutoDress'
  }
  return 'svipPointLog.actionConfirm.revokeAutoOther'
}

const handleRevoke = (row: SvipPointLogRecord) =>
  confirmAndCall(
    resolveRevokeConfirmKey(row),
    () => revokeExchangeOrder({ orderNo: row.orderNo! }),
    row
  )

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
        <template #buttons>
          <CustomButton
            preset="export"
            @click="handleExport"
          />
        </template>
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
            <template #displayStatus="{ row }">
              <!--
                六态展示：服务端按 status + 72h + 装扮过期统一推导。
                履约出错（如装扮已穿戴过期）时悬浮 fulfillmentMessage 帮运营快速定位。
              -->
              <el-tooltip
                v-if="row.fulfillmentMessage"
                :content="row.fulfillmentMessage"
                placement="top"
              >
                <el-tag :type="getDisplayStatusTagType(row.displayStatus)">
                  {{
                    row.displayStatusDesc || getDisplayStatusLabel(row.displayStatus)
                  }}
                </el-tag>
              </el-tooltip>
              <el-tag v-else :type="getDisplayStatusTagType(row.displayStatus)">
                {{
                  row.displayStatusDesc || getDisplayStatusLabel(row.displayStatus)
                }}
              </el-tag>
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
