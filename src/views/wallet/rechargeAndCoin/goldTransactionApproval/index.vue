<script lang="ts" setup>
import {
  CUSTOM_CHANNEL_MAP,
  CUSTOM_OPERATION_REASON_MAP,
  getOperationReasonOptions,
  getPayTypeOperation,
  getSearchColumns,
  getStatusOptions,
  getTableColumns
} from './pageConfig'
import {
  cancelAllTaskApi,
  cancelTaskApi,
  passAllApprovalApi,
  passApprovalApi,
  queryGoldList,
  rejectApprovalApi,
  restartTaskApi
} from '@/api/wallet/goldTransactionApproval'
import { computed, ref, watch } from 'vue'
import { formatNumberWithCommas, optionArrayToMap } from '@kiti/utils'
import CountryCascader from '@/components/common/CountryCascader.vue'
import { QuestionFilled } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldTransactionApproval'
})

const filterDefaults = () => ({
  taskId: null,
  userId: null,
  sign: '',
  type: null,
  timeRange: [
    dayjs().subtract(30, 'day').format('YYYY-MM-DD') + ' 00:00:00', // 30天前
    dayjs().format('YYYY-MM-DD') + ' 23:59:59' // 今天
  ],
  currencyType: null, // 添加货币类型字段
  operationType: null
})

const rejectAllLoading = ref(false)
const rejectLoading = ref(false)
const searchForm = ref<any>(filterDefaults())
const cancelLoading = ref(false)
const countries = ref<string[][]>([])
const passAllLoading = ref(false)
const passLoading = ref(false)
const issueLoading = ref(false)

// 监听 operationType 和 currencyType 的变化，当它们被清空时清空 operationType
watch(
  () => [searchForm.value.operationType, searchForm.value.currencyType],
  (
    [newOperationType, newCurrencyType],
    [oldOperationType, oldCurrencyType]
  ) => {
    // 如果 operationType 或 currencyType 从有值变为无值，清空 operationType
    if (
      (oldOperationType && !newOperationType) ||
      (oldCurrencyType && !newCurrencyType)
    ) {
      searchForm.value.operationType = null
    }
  },
  { deep: true }
)

const formatCustom = params => {
  let realOperationReasonCode = ''
  let realOperationChannelCode = ''

  // 操作原因选自定义的处理
  if (params.operationReasonCode === 'custom') {
    const key = `${params.currencyType}-${params.operationType}`
    const mapped = CUSTOM_OPERATION_REASON_MAP[key]

    if (mapped) {
      realOperationReasonCode = mapped
    }
  }

  // 渠道选自定义处理
  if (params.operationChannelCode === 'custom') {
    const key = `${params.currencyType}-${params.operationType}`
    const mapped = CUSTOM_CHANNEL_MAP[key]

    if (mapped) {
      realOperationChannelCode = mapped
    }
  }

  return {
    realOperationReasonCode,
    realOperationChannelCode
  }
}

const handleFormatParams = (params, pagination?) => {
  const { realOperationReasonCode, realOperationChannelCode } =
    formatCustom(params)

  const paramsVal = {
    ...params,
    operationReasonCode:
      params.operationReasonCode === 'custom'
        ? realOperationReasonCode
        : params.operationReasonCode,
    operationChannelCode:
      params.operationChannelCode === 'custom'
        ? realOperationChannelCode
        : params.operationChannelCode,
    startTime: params?.timeRange?.[0] ? params.timeRange[0] : '',
    endTime: params?.timeRange?.[1] ? params.timeRange[1] : '',
    isApprove: true
  }

  if (pagination) {
    paramsVal.pageNo = pagination.currentPage
    paramsVal.pageSize = pagination.pageSize
  }

  delete paramsVal.timeRange
  return paramsVal
}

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
} = useTable({
  searchParams: searchForm,
  transformParams: handleFormatParams,
  fetchApi: queryGoldList,
  onError: err => {
    message(err, { type: 'error' })
  }
})

const rules = {
  targetUserIdNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  countries.value = []
  onSearch()
}

const handleCancel = async row => {
  try {
    cancelLoading.value = true
    const res = await cancelTaskApi({
      taskId: row.taskId
    })

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    cancelLoading.value = false
  }
}

const handleIssue = async row => {
  try {
    issueLoading.value = true
    const res = await restartTaskApi({ taskId: row.taskId })

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    issueLoading.value = false
  }
}

const handlePass = async row => {
  try {
    passLoading.value = true
    const res = await passApprovalApi({
      taskId: row.taskId
    })

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    passLoading.value = false
  }
}

const handleAllPass = async () => {
  try {
    passAllLoading.value = true

    const res = await passAllApprovalApi(handleFormatParams(searchForm.value))

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    passAllLoading.value = false
  }
}

// 一键拒绝审批
const handleAllReject = async () => {
  try {
    rejectAllLoading.value = true

    const res = await cancelAllTaskApi(handleFormatParams(searchForm.value))

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    rejectAllLoading.value = false
  }
}

const handleReject = async row => {
  try {
    rejectLoading.value = true
    const res = await rejectApprovalApi({
      taskId: row.taskId
    })

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    rejectLoading.value = false
  }
}

// 动态获取操作原因选项
const operationReasonOptions = computed(() =>
  getOperationReasonOptions(
    searchForm.value.currencyType,
    searchForm.value.operationType
  )
)

// 动态获取买入渠道选项
const payTypeOptions = computed(() =>
  getPayTypeOperation(searchForm.value.operationType)
)

const searchColumns = computed(() =>
  getSearchColumns(searchForm.value, operationReasonOptions, payTypeOptions)
)
</script>

<template>
  <div>
    <el-card>
      <PlusSearch
        v-model="searchForm"
        :columns="searchColumns"
        :rules="rules"
        needValidate
        :hasUnfold="false"
        :hasErrorTip="false"
        label-width="auto"
        label-position="right"
        @keydown.enter="onSearch"
        @search="onSearch"
        @reset="handleReset"
      >
        <template #plus-field-countryCodeList>
          <CountryCascader
            v-model="countries"
            :label="t('goldTransactionApproval.countryCode')"
            item-style="width: 342px"
            :maxTags="1"
            @change="(val: string[]) => (searchForm.countryCodeList = val)"
          />
        </template>
      </PlusSearch>
    </el-card>

    <el-card class="mt-2">
      <PureTableBar
        :columns="getTableColumns()"
        @refresh="fetchData"
      >
        <template #buttons>
          <CustomButton
            scene="toolbar"
            type="primary"
            :loading="passAllLoading"
            @click="handleAllPass()"
          >
            {{ t('goldTransactionApproval.passAllBtn') }}
          </CustomButton>

          <CustomButton
            scene="toolbar"
            type="danger"
            :loading="rejectAllLoading"
            @click="handleAllReject()"
          >
            {{ t('goldTransactionApproval.rejectAllBtn') }}
          </CustomButton>
        </template>

        <template #customContent>
          <el-text type="danger">
            {{ t('goldTransactionApproval.tips') }}
          </el-text>
        </template>

        <template v-slot="{ size, dynamicColumns }">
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
            <template #amountSlot="{ row }">
              <div v-if="row.currencyType === 2">
                <div>
                  {{ t('goldTransactionApproval.availableBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{
                      formatNumberWithCommas(row.withdrawableChangeAmount || '')
                    }}
                  </el-text>
                </div>

                <div>
                  {{ t('goldTransactionApproval.frozenBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{ formatNumberWithCommas(row.delayedChangeAmount || '') }}
                  </el-text>
                </div>
              </div>

              <div v-else-if="row.currencyType === 4">
                <div>
                  {{ t('goldTransactionApproval.availableBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{ formatNumberWithCommas(row.unLockGameCoin || '') }}
                  </el-text>
                </div>

                <div>
                  {{ t('goldTransactionApproval.frozenBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{ formatNumberWithCommas(row.lockGameCoin || '') }}
                  </el-text>
                </div>
              </div>

              <div v-else>
                <el-text :type="row.operationType === 2 ? 'danger' : 'success'">
                  {{ formatNumberWithCommas(row.amount || '') }}
                </el-text>
              </div>
            </template>

            <template #allCountSlot="{ row }">
              <el-text
                v-if="row.totalBalance < 0"
                type="danger"
              >
                {{ formatNumberWithCommas(row.totalBalance || '') }}
              </el-text>

              <span v-else>
                {{ formatNumberWithCommas(row.totalBalance || '') }}
              </span>
            </template>

            <template #validPeriodSlot="{ row }">
              <template v-if="row.currencyType === 4">
                <div v-if="row.status === 2">
                  <div v-if="row.operationType === 1">
                    <div>
                      {{
                        t('goldTransactionApproval.availableBalanceExpireTime')
                      }}:
                      {{
                        row.unLockGameCoinValidityType === 1
                          ? t('goldTransactionApproval.permanent')
                          : row.unLockGameCoinExpireTime
                      }}
                    </div>

                    <div>
                      {{
                        t('goldTransactionApproval.frozenBalanceExpireTime')
                      }}:
                      {{
                        row.lockGameCoinValidityType === 1
                          ? t('goldTransactionApproval.permanent')
                          : row.lockGameCoinExpireTime
                      }}
                    </div>
                  </div>

                  <span v-else>/</span>
                </div>

                <template v-else>
                  <div v-if="row.operationType === 1">
                    <div>
                      {{
                        t(
                          'goldTransactionApproval.availableBalanceValidPeriod'
                        )
                      }}:
                      {{
                        row.unLockGameCoinValidityType === 1
                          ? t('goldTransactionApproval.permanent')
                          : `${row.unLockGameCoinValidityDays}${t('goldTransactionApproval.day')}`
                      }}
                    </div>

                    <div>
                      {{
                        t('goldTransactionApproval.frozenBalanceValidPeriod')
                      }}:
                      {{
                        row.lockGameCoinValidityType === 1
                          ? t('goldTransactionApproval.permanent')
                          : `${row.lockGameCoinValidityDays}${t('goldTransactionApproval.day')}`
                      }}
                    </div>
                  </div>

                  <span v-else>/</span>
                </template>
              </template>

              <div v-else>/</div>
            </template>

            <template #showPopupSlot="{ row }">
              <div v-if="row.currencyType === 4 && row.operationType === 1">
                <div>
                  {{ t('goldTransactionApproval.unLockGameCoinShowPopup') }}:
                  {{ row.unLockGameCoinPop ? t('common.yes') : t('common.no') }}
                </div>

                <div>
                  {{ t('goldTransactionApproval.lockGameCoinShowPopup') }}:
                  {{ row.lockGameCoinPop ? t('common.yes') : t('common.no') }}
                </div>
              </div>

              <span v-else>/</span>
            </template>

            <template #statusSlot="{ row }">
              <el-space v-if="row.status === 6">
                <el-text type="danger">
                  {{ optionArrayToMap(getStatusOptions())[row.status] || '-' }}
                </el-text>

                <el-tooltip
                  effect="dark"
                  :content="row.failReason"
                  placement="top"
                >
                  <QuestionFilled style="width: 20px; height: 20px" />
                </el-tooltip>
              </el-space>

              <el-text v-else>
                {{ optionArrayToMap(getStatusOptions())[row.status] || '-' }}
              </el-text>
            </template>

            <template #operation="{ row }">
              <el-button-group v-if="row.status === 0">
                <CustomButton
                  scene="operation"
                  type="primary"
                  :loading="passLoading"
                  @click="handlePass(row)"
                >
                  {{ t('goldTransactionApproval.pass') }}
                </CustomButton>

                <CustomButton
                  scene="operation"
                  type="danger"
                  :loading="rejectLoading"
                  @click="handleReject(row)"
                >
                  {{ t('goldTransactionApproval.rejectBtn') }}
                </CustomButton>
              </el-button-group>

              <CustomButton
                v-else-if="row.status === 3"
                scene="operation"
                type="primary"
                :loading="issueLoading"
                @click="handleIssue(row)"
              >
                {{ t('goldTransactionApproval.issueBtn') }}
              </CustomButton>

              <el-popconfirm
                v-else-if="row.status === 1"
                :title="t('goldTransactionApproval.withdrawBtn')"
                placement="top"
                @confirm="handleCancel(row)"
              >
                <template #reference>
                  <CustomButton
                    scene="operation"
                    :loading="cancelLoading"
                    type="danger"
                  >
                    {{ t('buttons.cancel') }}
                  </CustomButton>
                </template>
              </el-popconfirm>

              <span v-else>-</span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>
  </div>
</template>
