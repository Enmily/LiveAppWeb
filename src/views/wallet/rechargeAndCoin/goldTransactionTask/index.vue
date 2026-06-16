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
  downloadFile,
  queryGoldList,
  restartTaskApi,
  withdrawAllTaskApi,
  withdrawTaskApi
} from '@/api/wallet/goldTransactionTask'
import { computed, ref, watch } from 'vue'
import {
  downloadBlob,
  formatNumberWithCommas,
  optionArrayToMap
} from '@kiti/utils'
import BatchUploadModal from './components/BatchUploadModal.vue'
import AutoCompensationGrantModal from './components/AutoCompensationGrantModal.vue'
import CountryCascader from '@/components/common/CountryCascader.vue'
import DownloadModal from './components/DownloadModal.vue'
import GameCoinValidityInfo from './components/GameCoinValidityInfo.vue'
import { QuestionFilled } from '@element-plus/icons-vue'
import SingleIssueModal from './components/SingleIssueModal.vue'
import dayjs from 'dayjs'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useNav } from '@/layout/hooks/useNav'
import { useTable } from '@/hooks/useTable'

defineOptions({
  name: 'GoldTransactionTask'
})

const filterDefaults = () => ({
  taskId: null,
  userId: null,
  sign: '',
  type: null,
  timeRange: [
    dayjs().subtract(30, 'day').format('YYYY-MM-DD') + ' 00:00:00', // 30天前
    dayjs().format('YYYY-MM-DD') + ' 23:59:59' // 今天
  ]
})

const { username } = useNav()

const searchForm = ref<any>(filterDefaults())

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

const mineLoading = ref(false)
const modalForm = ref<typeof SingleIssueModal>()
const batchUploadModalRef = ref<typeof BatchUploadModal>()
const autoCompensationGrantModalRef =
  ref<typeof AutoCompensationGrantModal>()
const countries = ref<string[][]>([])
const exportLoading = ref(false)
const cancelAllLoading = ref(false)
const withdrawAllLoading = ref(false)
const downloadModalRef = ref<typeof DownloadModal>()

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
    isApprove: false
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
  paginationConfig: {
    pageSizes: [10, 20, 30, 50, 100, 200]
  },
  searchParams: searchForm,
  transformParams: handleFormatParams,
  fetchApi: queryGoldList,
  onError: err => {
    message(err, { type: 'error' })
  }
})

const rules = {
  targetIdNum: [{ pattern: /^\d+$/, message: t('validator.onlyNumber') }]
}

const handleReset = () => {
  searchForm.value = filterDefaults()
  countries.value = []
  onSearch()
}

const handleWithdrawAll = async () => {
  try {
    withdrawAllLoading.value = true
    const res = await withdrawAllTaskApi(handleFormatParams(searchForm.value))

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } finally {
    withdrawAllLoading.value = false
  }
}

const handleCancel = async (type, row?) => {
  try {
    if (type === 'multi') {
      const res = await cancelAllTaskApi(handleFormatParams(searchForm.value))

      if (res.resultCode === 1) {
        message(res.message, { type: 'success' })
        fetchData()
      } else {
        message(res.message, { type: 'warning' })
      }
    } else {
      // 取消单条任务
      const res = await cancelTaskApi({
        taskId: row.taskId
      })

      if (res.resultCode === 1) {
        message(res.message, { type: 'success' })
        fetchData()
      } else {
        message(res.message, { type: 'warning' })
      }
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const handleUploadModal = () => {
  batchUploadModalRef.value?.open()
}

const handleOpenModal = () => {
  modalForm.value.open()
}

const handleAutoCompensationGrant = () => {
  autoCompensationGrantModalRef.value?.open()
}

const handleExport = async () => {
  exportLoading.value = true
  const params = handleFormatParams(searchForm.value, pagination.value)

  const res: any = await downloadFile(params)

  downloadBlob(res, t('goldTransactionTask.goldTransactionRecord') + '.xls')

  exportLoading.value = false
}

const handleMine = async () => {
  mineLoading.value = true
  searchForm.value.onlyMine = true
  // 重置到第一页
  pagination.value.currentPage = 1
  try {
    await fetchData()
  } finally {
    mineLoading.value = false
  }
}

const handleTemplateDownload = () => {
  downloadModalRef.value?.open()
}

const handleWithdraw = async row => {
  try {
    const res = await withdrawTaskApi({ taskId: row.taskId })

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    console.error(e)
    message(t('tips.operateFailed'), { type: 'error' })
  }
}

const handleIssue = async row => {
  try {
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
  }
}

// 动态获取操作原因选项
const operationReasonOptions = computed(() =>
  getOperationReasonOptions(
    searchForm.value.currencyType,
    searchForm.value.operationType,
    null,
    'list'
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
            :label="t('goldTransactionTask.regionCode')"
            class="pk-list-select-country"
            item-style="width: 320px"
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
            v-if="hasAuth('btn:withdrawAll:goldTransactionTask')"
            scene="toolbar"
            type="warning"
            :loading="withdrawAllLoading"
            @click="handleWithdrawAll"
          >
            {{ t('goldTransactionTask.withdrawAllBtn') }}
          </CustomButton>

          <CustomButton
            v-if="hasAuth('btn:cancelAll:goldTransactionTask')"
            scene="toolbar"
            type="danger"
            :loading="cancelAllLoading"
            @click="handleCancel('multi')"
          >
            {{ t('goldTransactionTask.cancelAll') }}
          </CustomButton>

          <CustomButton
            preset="export"
            :loading="exportLoading"
            @click="handleExport"
          />

          <CustomButton
            scene="toolbar"
            type="warning"
            :loading="mineLoading"
            @click="handleMine"
          >
            {{ t('goldTransactionTask.mine') }}
          </CustomButton>

          <CustomButton
            v-if="hasAuth('btn:autoCompensation:goldTransactionTask')"
            scene="toolbar"
            type="primary"
            @click="handleAutoCompensationGrant"
          >
            {{ t('goldTransactionTask.autoCompensationGrantTitle') }}
          </CustomButton>

          <CustomButton
            v-if="hasAuth('btn:singleIssue:goldTransactionTask')"
            scene="toolbar"
            type="primary"
            @click="handleOpenModal"
          >
            {{ t('goldTransactionTask.singleIssue') }}
          </CustomButton>

          <CustomButton
            v-if="hasAuth('btn:import:goldTransactionTask')"
            scene="toolbar"
            type="primary"
            @click="handleUploadModal"
          >
            {{ t('goldTransactionTask.batchAdd') }}
          </CustomButton>

          <CustomButton
            scene="toolbar"
            @click="handleTemplateDownload"
          >
            {{ t('goldTransactionTask.templateDownload') }}
          </CustomButton>
        </template>

        <template #customContent>
          <el-text type="danger">
            {{ t('goldTransactionTask.tips') }}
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
                  {{ t('goldTransactionTask.availableBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{
                      formatNumberWithCommas(row.withdrawableChangeAmount || '')
                    }}
                  </el-text>
                </div>

                <div>
                  {{ t('goldTransactionTask.frozenBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{ formatNumberWithCommas(row.delayedChangeAmount || '') }}
                  </el-text>
                </div>
              </div>

              <div v-else-if="row.currencyType === 4">
                <div>
                  {{ t('goldTransactionTask.availableBalance') }}:
                  <el-text
                    :type="row.operationType === 2 ? 'danger' : 'success'"
                  >
                    {{ formatNumberWithCommas(row.unLockGameCoin || '') }}
                  </el-text>
                </div>

                <div>
                  {{ t('goldTransactionTask.frozenBalance') }}:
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
                <GameCoinValidityInfo :row="row" />
              </template>

              <div v-else>/</div>
            </template>

            <template #showPopupSlot="{ row }">
              <div
                v-if="
                  row.currencyType === 4 &&
                  row.operationType === 1 &&
                  row.targetIdType === 1
                "
              >
                <div>
                  {{ t('goldTransactionTask.unLockGameCoinShowPopup') }}:
                  {{ row.unLockGameCoinPop ? t('common.yes') : t('common.no') }}
                </div>

                <div>
                  {{ t('goldTransactionTask.lockGameCoinShowPopup') }}:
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
              <CustomButton
                v-if="
                  hasAuth('btn:columnIssue:goldTransactionTask') &&
                  [row.operatorName, row.submitterName]?.includes(username) &&
                  row.status === 3
                "
                scene="operation"
                @click="handleIssue(row)"
              >
                {{ t('goldTransactionTask.issueBtn') }}
              </CustomButton>

              <el-popconfirm
                v-else-if="
                  row.status === 1 &&
                  hasAuth('btn:cancel:goldTransactionTask') &&
                  [row.operatorName, row.submitterName]?.includes(username)
                "
                :title="t('goldTransactionTask.cancelWithdrawBtn')"
                placement="top"
                @confirm="handleCancel('single', row)"
              >
                <template #reference>
                  <CustomButton
                    scene="operation"
                    type="danger"
                  >
                    {{ t('buttons.cancel') }}
                  </CustomButton>
                </template>
              </el-popconfirm>

              <!-- 只有初级的人展示按钮&待审批的状态 -->
              <CustomButton
                v-else-if="
                  row.status === 0 &&
                  hasAuth('btn:withdraw:goldTransactionTask') &&
                  [row.operatorName, row.submitterName]?.includes(username)
                "
                link
                type="warning"
                @click="handleWithdraw(row)"
              >
                {{ t('goldTransactionTask.withdrawBtn') }}
              </CustomButton>

              <span v-else>-</span>
            </template>
          </PureTable>
        </template>
      </PureTableBar>
    </el-card>

    <SingleIssueModal
      ref="modalForm"
      @refresh="fetchData"
    />

    <AutoCompensationGrantModal
      ref="autoCompensationGrantModalRef"
      @refresh="fetchData"
    />

    <BatchUploadModal
      ref="batchUploadModalRef"
      @refresh="onSearch"
    />

    <DownloadModal ref="downloadModalRef" />
  </div>
</template>
