<script setup lang="ts">
import type {
  AutoCompensationDetailRow,
  AutoCompensationGrantResult,
  AutoCompensationQueryParams,
  AutoCompensationStatus
} from '@/api/wallet/autoCompensation'
import { computed, reactive, ref } from 'vue'
import {
  deleteRuAutoCompensationDetail,
  grantRuAutoCompensationBatch,
  grantRuAutoCompensationDetail,
  queryRuAutoCompensationDetails,
  updateRuAutoCompensationAmount
} from '@/api/wallet/autoCompensation'
import { ElMessageBox } from 'element-plus'
import dayjs from 'dayjs'
import { formatNumberWithCommas } from '@kiti/utils'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useTable } from '@/hooks/useTable'

type QueryForm = AutoCompensationQueryParams & {
  businessDateRange?: string[]
}

const emit = defineEmits<{
  refresh: []
}>()

const visible = ref(false)
const selectedRows = ref<AutoCompensationDetailRow[]>([])
const batchGrantLoading = ref(false)
const grantingIds = reactive<Set<number | string>>(new Set())

const editableOrDeletableStatuses: AutoCompensationStatus[] = ['CALCULATED']
const grantableStatuses: AutoCompensationStatus[] = ['CALCULATED', 'FAILED']

const autoCompensationStatusLabelMap = computed<
  Record<AutoCompensationStatus, string>
>(() => ({
  INIT: t('goldTransactionTask.autoCompensationStatusInit'),
  CALCULATED: t('goldTransactionTask.autoCompensationStatusCalculated'),
  SKIPPED: t('goldTransactionTask.autoCompensationStatusSkipped'),
  GRANTING: t('goldTransactionTask.autoCompensationStatusGranting'),
  SUCCESS: t('goldTransactionTask.autoCompensationStatusSuccess'),
  FAILED: t('goldTransactionTask.autoCompensationStatusFailed'),
  EXPIRED: t('goldTransactionTask.autoCompensationStatusExpired')
}))

const autoCompensationStatusFilterOptions = computed(() => [
  {
    label: t('goldTransactionTask.autoCompensationStatusDefault'),
    value: ''
  },
  {
    label: autoCompensationStatusLabelMap.value.CALCULATED,
    value: 'CALCULATED'
  },
  {
    label: autoCompensationStatusLabelMap.value.GRANTING,
    value: 'GRANTING'
  },
  {
    label: autoCompensationStatusLabelMap.value.SUCCESS,
    value: 'SUCCESS'
  },
  {
    label: autoCompensationStatusLabelMap.value.FAILED,
    value: 'FAILED'
  },
  {
    label: autoCompensationStatusLabelMap.value.EXPIRED,
    value: 'EXPIRED'
  }
])

const filterDefaults = (): QueryForm => ({
  businessDateRange: [
    dayjs().subtract(7, 'day').format('YYYY-MM-DD'),
    dayjs().format('YYYY-MM-DD')
  ],
  batchNo: '',
  userId: '',
  kitiId: '',
  status: ''
})

const searchForm = ref<QueryForm>(filterDefaults())

const tableColumns = computed<TableColumnList>(() => [
  {
    type: 'selection',
    width: 48,
    align: 'center',
    selectable: (row: AutoCompensationDetailRow) => isGrantable(row)
  },
  {
    label: t('goldTransactionTask.businessDate'),
    prop: 'businessDate',
    minWidth: 120
  },
  {
    label: t('goldTransactionTask.batchNo'),
    prop: 'batchNo',
    minWidth: 150,
    showOverflowTooltip: true
  },
  {
    label: t('goldTransactionTask.autoCompensationUserId'),
    prop: 'userId',
    minWidth: 110
  },
  {
    label: t('goldTransactionTask.kitiId'),
    prop: 'kitiId',
    minWidth: 110
  },
  {
    label: t('goldTransactionTask.userName'),
    prop: 'kitiName',
    minWidth: 130,
    showOverflowTooltip: true
  },
  {
    label: t('goldTransactionTask.familyLeaderIdNum'),
    prop: 'familyLeaderIdNum',
    minWidth: 140,
    showOverflowTooltip: true
  },
  {
    label: t('goldTransactionTask.familyLeaderNickname'),
    prop: 'familyLeaderNickname',
    minWidth: 150,
    showOverflowTooltip: true
  },
  {
    label: t('goldTransactionTask.lossGold'),
    prop: 'lossGold',
    minWidth: 130,
    formatter: rowValueFormatter('lossGold')
  },
  {
    label: 'RTP',
    prop: 'rtp',
    minWidth: 90
  },
  {
    label: t('goldTransactionTask.tierCode'),
    prop: 'tierCode',
    minWidth: 100
  },
  {
    label: t('goldTransactionTask.rewardGameCoin'),
    prop: 'rewardGameCoin',
    minWidth: 150,
    formatter: rowValueFormatter('rewardGameCoin')
  },
  {
    label: t('goldTransactionTask.status'),
    prop: 'status',
    slot: 'status',
    minWidth: 110
  },
  {
    label: t('goldTransactionTask.grantAt'),
    prop: 'grantAt',
    minWidth: 160,
    showOverflowTooltip: true
  },
  {
    label: t('goldTransactionTask.operation'),
    slot: 'operation',
    fixed: 'right',
    minWidth: 220
  }
])

const selectedGrantableIds = computed(() =>
  selectedRows.value.filter(isGrantable).map(row => row.id)
)

const batchGrantDisabled = computed(
  () => selectedGrantableIds.value.length === 0
)

const transformParams = (
  params: QueryForm,
  pagination?: { currentPage?: number; pageSize?: number }
): QueryForm => ({
  batchNo: params.batchNo,
  userId: params.userId,
  kitiId: params.kitiId,
  status: params.status || undefined,
  businessDateStart: params.businessDateRange?.[0],
  businessDateEnd: params.businessDateRange?.[1],
  pageNo: pagination?.currentPage,
  pageSize: pagination?.pageSize
})

const {
  tableData,
  loading,
  loadingConfig,
  headerCellStyle,
  pagination,
  fetchData,
  onPageCurrentChange,
  onPageSizeChange,
  onSearch
} = useTable<QueryForm, AutoCompensationDetailRow>({
  searchParams: searchForm,
  immediate: false,
  paginationConfig: {
    pageSizes: [10, 20, 30, 50, 100]
  },
  transformParams,
  fetchApi: queryRuAutoCompensationDetails,
  onError: err => {
    message(err, { type: 'error' })
  }
})

function rowValueFormatter(prop: 'lossGold' | 'rewardGameCoin') {
  return (row: AutoCompensationDetailRow) =>
    formatNumberWithCommas(row[prop] ?? '')
}

function isEditableOrDeletable(row: AutoCompensationDetailRow) {
  return editableOrDeletableStatuses.includes(row.status)
}

function isGrantable(row: AutoCompensationDetailRow) {
  return grantableStatuses.includes(row.status)
}

function isGranting(row: AutoCompensationDetailRow) {
  return grantingIds.has(row.id)
}

function getGrantButtonLabel(row: AutoCompensationDetailRow) {
  return row.status === 'FAILED'
    ? t('goldTransactionTask.autoCompensationRetryGrant')
    : t('goldTransactionTask.autoCompensationGrant')
}

function getStatusLabel(status: AutoCompensationStatus) {
  return autoCompensationStatusLabelMap.value[status] || status || '-'
}

function getStatusTagType(status: AutoCompensationStatus) {
  const statusTagTypes: Partial<
    Record<
      AutoCompensationStatus,
      'primary' | 'success' | 'info' | 'warning' | 'danger'
    >
  > = {
    CALCULATED: 'warning',
    GRANTING: 'primary',
    SUCCESS: 'success',
    FAILED: 'danger',
    EXPIRED: 'info',
    SKIPPED: 'info',
    INIT: 'info'
  }

  return statusTagTypes[status] || 'info'
}

function getGrantFailureMessage(result?: AutoCompensationGrantResult) {
  return result?.reason
    ? t('goldTransactionTask.autoCompensationGrantFailedWithReason', {
        reason: result.reason
      })
    : t('goldTransactionTask.autoCompensationGrantFailed')
}

function showSingleGrantResult(
  result: AutoCompensationGrantResult | undefined,
  fallbackMessage: string
) {
  if (result?.status === 'SUCCESS') {
    message(
      fallbackMessage || t('goldTransactionTask.autoCompensationGrantSuccess'),
      { type: 'success' }
    )
    return
  }

  if (result?.status === 'GRANTING') {
    message(t('goldTransactionTask.autoCompensationGrantProcessing'), {
      type: 'warning'
    })
    return
  }

  if (result?.status === 'FAILED') {
    message(getGrantFailureMessage(result), { type: 'warning' })
    return
  }

  message(fallbackMessage, { type: 'warning' })
}

function open() {
  visible.value = true
  searchForm.value = filterDefaults()
  selectedRows.value = []
  grantingIds.clear()
  pagination.value.currentPage = 1
  fetchData()
}

function close() {
  visible.value = false
  selectedRows.value = []
  grantingIds.clear()
}

function handleReset() {
  searchForm.value = filterDefaults()
  selectedRows.value = []
  onSearch()
}

function handleSelectionChange(rows: AutoCompensationDetailRow[]) {
  selectedRows.value = rows
}

async function handleEditAmount(row: AutoCompensationDetailRow) {
  if (!isEditableOrDeletable(row)) {
    return
  }

  try {
    const { value } = await ElMessageBox.prompt(
      t('goldTransactionTask.autoCompensationAmountPrompt'),
      t('goldTransactionTask.autoCompensationEditAmount'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        inputValue: `${row.rewardGameCoin ?? ''}`,
        inputPattern: /^[1-9]\d*$/,
        inputErrorMessage: t('goldTransactionTask.autoCompensationAmountRule')
      }
    )

    const res = await updateRuAutoCompensationAmount(row.id, value)

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      message(t('tips.operateFailed'), { type: 'error' })
    }
  }
}

async function handleDelete(row: AutoCompensationDetailRow) {
  if (!isEditableOrDeletable(row)) {
    return
  }

  try {
    await ElMessageBox.confirm(
      t('goldTransactionTask.autoCompensationDeleteConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await deleteRuAutoCompensationDetail(row.id)

    if (res.resultCode === 1) {
      message(res.message, { type: 'success' })
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      message(t('tips.operateFailed'), { type: 'error' })
    }
  }
}

async function handleGrant(row: AutoCompensationDetailRow) {
  if (!isGrantable(row) || grantingIds.has(row.id)) {
    return
  }

  grantingIds.add(row.id)

  try {
    await ElMessageBox.confirm(
      t('goldTransactionTask.autoCompensationGrantConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await grantRuAutoCompensationDetail(row.id)

    if (res.resultCode === 1) {
      showSingleGrantResult(res.result, res.message)
      emit('refresh')
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      message(t('tips.operateFailed'), { type: 'error' })
    }
  } finally {
    grantingIds.delete(row.id)
  }
}

async function handleBatchGrant() {
  if (batchGrantLoading.value) {
    return
  }

  const detailIds = selectedGrantableIds.value

  if (!detailIds.length) {
    message(t('goldTransactionTask.autoCompensationSelectGrantable'), {
      type: 'warning'
    })
    return
  }

  batchGrantLoading.value = true

  try {
    await ElMessageBox.confirm(
      t('goldTransactionTask.autoCompensationBatchGrantConfirm'),
      t('common.warning'),
      {
        confirmButtonText: t('common.confirm'),
        cancelButtonText: t('common.cancel'),
        type: 'warning'
      }
    )

    const res = await grantRuAutoCompensationBatch(detailIds)

    if (res.resultCode === 1) {
      const result = res.result || []
      const successCount = result.filter(
        item => item.status === 'SUCCESS'
      ).length
      const grantingCount = result.filter(
        item => item.status === 'GRANTING'
      ).length
      const failedResults = result.filter(item => item.status === 'FAILED')
      const total = result.length || detailIds.length
      const failedCount = failedResults.length
      const failureSample = failedResults
        .slice(0, 3)
        .map(item => {
          const target = item.businessId || item.id

          return item.reason ? `${target}: ${item.reason}` : `${target}`
        })
        .filter(Boolean)
        .join('; ')
      const summary = t(
        'goldTransactionTask.autoCompensationBatchGrantSummary',
        {
          successCount,
          total,
          grantingCount,
          failedCount
        }
      )

      message(
        failureSample
          ? `${summary}; ${t('goldTransactionTask.autoCompensationBatchGrantFailureSample', { failureSample })}`
          : summary,
        {
          type:
            grantingCount > 0 || failedCount > 0 || successCount !== total
              ? 'warning'
              : 'success'
        }
      )

      emit('refresh')
      fetchData()
    } else {
      message(res.message, { type: 'warning' })
      return
    }
  } catch (err) {
    if (err !== 'cancel' && err !== 'close') {
      message(t('tips.operateFailed'), { type: 'error' })
    }
  } finally {
    batchGrantLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-drawer
    v-model="visible"
    :title="t('goldTransactionTask.autoCompensationGrantTitle')"
    size="88%"
    destroy-on-close
    @close="close"
  >
    <el-form
      :model="searchForm"
      class="auto-compensation-search"
      label-position="right"
      label-width="auto"
      inline
      @submit.prevent
    >
      <el-form-item :label="t('goldTransactionTask.businessDate')">
        <el-date-picker
          v-model="searchForm.businessDateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          :start-placeholder="t('goldTransactionTask.startDate')"
          :end-placeholder="t('goldTransactionTask.endDate')"
          clearable
        />
      </el-form-item>

      <el-form-item :label="t('goldTransactionTask.batchNo')">
        <el-input
          v-model.trim="searchForm.batchNo"
          clearable
          style="width: 180px"
          @keydown.enter="onSearch"
        />
      </el-form-item>

      <el-form-item :label="t('goldTransactionTask.userId')">
        <el-input
          v-model.trim="searchForm.userId"
          clearable
          style="width: 160px"
          @keydown.enter="onSearch"
        />
      </el-form-item>

      <el-form-item :label="t('goldTransactionTask.kitiId')">
        <el-input
          v-model.trim="searchForm.kitiId"
          clearable
          style="width: 160px"
          @keydown.enter="onSearch"
        />
      </el-form-item>

      <el-form-item :label="t('goldTransactionTask.status')">
        <el-select
          v-model="searchForm.status"
          style="width: 180px"
        >
          <el-option
            v-for="option in autoCompensationStatusFilterOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-space>
          <el-button
            type="primary"
            @click="onSearch"
          >
            {{ t('buttons.search') }}
          </el-button>

          <el-button @click="handleReset">
            {{ t('buttons.reset') }}
          </el-button>
        </el-space>
      </el-form-item>
    </el-form>

    <PureTableBar
      min-height="50vh"
      max-height="68vh"
      :columns="tableColumns"
      @refresh="fetchData"
    >
      <template #buttons>
        <el-button
          v-if="hasAuth('btn:grant:autoCompensationRu')"
          type="primary"
          :disabled="batchGrantDisabled || batchGrantLoading"
          :loading="batchGrantLoading"
          @click="handleBatchGrant"
        >
          {{ t('goldTransactionTask.autoCompensationBatchGrant') }}
        </el-button>
      </template>

      <template v-slot="{ size, dynamicColumns }">
        <PureTable
          border
          align-whole="center"
          row-key="id"
          :header-cell-style="headerCellStyle"
          :size="size"
          :data="tableData"
          :columns="dynamicColumns"
          :loading="loading"
          :loading-config="loadingConfig"
          :pagination="pagination"
          @selection-change="handleSelectionChange"
          @page-current-change="onPageCurrentChange"
          @page-size-change="onPageSizeChange"
        >
          <template #status="{ row }">
            <el-tag
              :type="getStatusTagType(row.status)"
              effect="light"
            >
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>

          <template #operation="{ row }">
            <el-space>
              <el-button
                v-if="hasAuth('btn:updateAmount:autoCompensationRu')"
                link
                type="primary"
                :disabled="!isEditableOrDeletable(row)"
                @click="handleEditAmount(row)"
              >
                {{ t('goldTransactionTask.autoCompensationEditAmount') }}
              </el-button>

              <el-button
                v-if="hasAuth('btn:grant:autoCompensationRu')"
                link
                type="primary"
                :disabled="!isGrantable(row) || isGranting(row)"
                :loading="isGranting(row)"
                @click="handleGrant(row)"
              >
                {{ getGrantButtonLabel(row) }}
              </el-button>

              <el-button
                v-if="hasAuth('btn:delete:autoCompensationRu')"
                link
                type="danger"
                :disabled="!isEditableOrDeletable(row)"
                @click="handleDelete(row)"
              >
                {{ t('goldTransactionTask.autoCompensationDelete') }}
              </el-button>

              <span
                v-if="
                  !hasAuth('btn:updateAmount:autoCompensationRu') &&
                  !hasAuth('btn:grant:autoCompensationRu') &&
                  !hasAuth('btn:delete:autoCompensationRu')
                "
              >
                -
              </span>
            </el-space>
          </template>
        </PureTable>
      </template>
    </PureTableBar>
  </el-drawer>
</template>

<style scoped lang="scss">
.auto-compensation-search {
  display: flex;
  flex-wrap: wrap;
  gap: 0 12px;
  padding-bottom: 12px;

  :deep(.el-form-item) {
    margin-right: 0;
    margin-bottom: 12px;
  }
}
</style>
