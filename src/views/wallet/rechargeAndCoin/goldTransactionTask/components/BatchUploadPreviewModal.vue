<script setup lang="ts">
import { getDefaultGoldTypeOptions, getGoldOperationType } from '../pageConfig'
import { ElMessageBox } from 'element-plus'
import GameCoinValidityInfo from './GameCoinValidityInfo.vue'
import dayjs from 'dayjs'
import { importConfirmApi } from '@/api/wallet/goldTransactionTask'
import { message } from '@/utils/message'
import { optionArrayToMap } from '@kiti/utils'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const props = defineProps<{
  currencyType: number | undefined
}>()

const emit = defineEmits<{
  'confirm-success': []
}>()

const visible = ref(false)
const uploadResult = ref<any>(null)
const importConfirmLoading = ref(false)

const isTimeoutError = (error: any) =>
  error?.code === 'ECONNABORTED' ||
  error?.message?.includes('timeout') ||
  error?.message?.includes('超时')

const handleConfirmSuccess = () => {
  handleClose()
  emit('confirm-success')
}

const handleTimeoutConfirm = async () => {
  await ElMessageBox.alert(
    t('goldTransactionTask.importConfirmTimeoutTip'),
    t('goldTransactionTask.prompt'),
    {
      type: 'warning',
      confirmButtonText: t('buttons.confirm'),
      closeOnClickModal: false,
      closeOnPressEscape: false,
      showClose: false
    }
  )
  handleConfirmSuccess()
}

const open = (resultData?: any) => {
  visible.value = true
  let showData = { ...(resultData?.result || {}) }

  showData.successData = showData.results
    .filter(item => item.valid)
    .map(item => ({
      ...item,
      ...(item.data || {})
    }))

  showData.failData = showData.results
    .filter(item => !item.valid)
    .map(item => ({
      ...item,
      ...(item.data || {})
    }))
    .sort((a, b) => {
      // afterBalance为负数的排在前面
      const aIsNegative = a.afterBalance < 0
      const bIsNegative = b.afterBalance < 0

      if (aIsNegative && !bIsNegative) {
        return -1
      }
      if (!aIsNegative && bIsNegative) {
        return 1
      }
      return 0
    })

  showData.totalCount = showData.successCount + showData.failCount

  uploadResult.value = showData
}

const handleConfirm = async () => {
  importConfirmLoading.value = true
  try {
    const response = await importConfirmApi({
      importToken: uploadResult.value.importToken
    })

    if (response.resultCode === 1) {
      message(t('tips.operateSuccess'), { type: 'success' })
      handleConfirmSuccess()
    } else {
      message(response.message || t('tips.operateFailed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    if (isTimeoutError(error)) {
      await handleTimeoutConfirm()
      return
    }
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    importConfirmLoading.value = false
  }
}

const showTableColumns = type => {
  // 添加失败原因展示列
  const failReasonColumn = {
    label: '失败原因',
    prop: 'message',
    minWidth: 150,
    formatter: (row: any) => row.message || '-'
  }

  const pointCols = []

  const payTypeCols = []

  const gameCols = []

  if (props.currencyType === 3) {
    payTypeCols.push({
      label: t('goldTransactionTask.payType'),
      prop: 'operationChannelLabel',
      minWidth: 90
    })
  }

  if (props.currencyType === 2) {
    pointCols.push(
      {
        label: t('goldTransactionTask.availableBalance'),
        prop: 'afterWithdrawablePoints',
        minWidth: 90
      },
      {
        label: t('goldTransactionTask.frozenBalance'),
        prop: 'afterDelayedPoints',
        minWidth: 90
      }
    )
  }

  if (props.currencyType === 4) {
    gameCols.push(
      {
        label: t('goldTransactionTask.validPeriod'),
        prop: 'gameCoinValidityDays',
        minWidth: 110,
        slot: 'gameCoinValidityDaysSlot'
      },
      {
        label: t('goldTransactionTask.isPopup'),
        prop: 'showPopup',
        slot: 'showPopupSlot',
        minWidth: 110
      },
      {
        label: t('goldTransactionTask.timedIssue'),
        prop: 'scheduled',
        minWidth: 90,
        formatter: (row: any) =>
          row.scheduled
            ? dayjs(row.sendTime).format('YYYY-MM-DD HH:mm:ss')
            : t('common.no')
      }
    )
  }

  const tableColumns: TableColumnList = [
    {
      label: t('goldTransactionTask.objectId'),
      prop: 'targetUserId',
      minWidth: 100
    },

    {
      label: t('goldTransactionTask.currencyType'),
      prop: 'currencyType',
      minWidth: 90,
      formatter: (row: any) => {
        const typeMap = optionArrayToMap(getDefaultGoldTypeOptions())

        return typeMap[row.currencyType] || '-'
      }
    },
    {
      label: t('goldTransactionTask.operationType'),
      prop: 'operationTypeDesc',
      minWidth: 90,
      formatter: (row: any) => {
        const typeMap = optionArrayToMap(getGoldOperationType())

        return typeMap[row.operationType] || '-'
      }
    },
    {
      label: t('goldTransactionTask.amount'),
      prop: 'amount',
      minWidth: 100,
      slot: 'amountSlot'
    },
    ...pointCols,
    {
      label: t('goldTransactionTask.afterTotalBalance'),
      slot: 'afterBalance',
      minWidth: 110
    },
    ...gameCols,
    {
      label: t('goldTransactionTask.operationReason'),
      prop: 'operationReason',
      minWidth: 100,
      formatter: (row: any) => {
        if (row.operationReasonCode?.includes('CUSTOM')) {
          return row.operationReasonCustom
        }
        return row.operationReason
      }
    },
    ...payTypeCols,
    {
      label: t('goldTransactionTask.operationTitle'),
      prop: 'operationTitle',
      minWidth: 100
    },
    {
      label: t('goldTransactionTask.approveName'),
      prop: 'approverName',
      minWidth: 100
    }
  ]

  if (type === 'fail') {
    return [...tableColumns, failReasonColumn]
  }
  return tableColumns
}

const handleClose = () => {
  visible.value = false
  uploadResult.value = null
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="$t('goldTransactionTask.batchAddResult')"
    width="1100px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="batch-upload-container">
      <div v-if="uploadResult">
        <el-alert
          :title="`本次一共导入数据：${uploadResult.totalCount}条，预计导入成功数：${uploadResult.successCount}，预计导入失败数：${uploadResult.failCount}`"
          type="primary"
          :closable="false"
        />

        <div
          v-if="uploadResult.failCount > 0"
          class="mt-4"
        >
          <el-text type="danger">
            {{ $t('goldTransactionTask.failData') }}
          </el-text>

          <PureTable
            border
            row-key="id"
            align-whole="center"
            :data="uploadResult.failData"
            :columns="showTableColumns('fail')"
          >
            <template #amountSlot="{ row }">
              <div v-if="row.currencyType === 2">
                <div>
                  {{ t('goldTransactionTask.availableBalance') }}:
                  {{ row.withdrawableChangeAmount }}
                </div>

                <div>
                  {{ t('goldTransactionTask.frozenBalance') }}:
                  {{ row.delayedChangeAmount }}
                </div>
              </div>

              <div v-else-if="row.currencyType === 4">
                <div v-if="row.unLockGameCoin !== null">
                  {{ t('goldTransactionTask.availableBalance') }}:
                  {{ row.unLockGameCoin }}
                </div>

                <div v-if="row.lockGameCoin !== null">
                  {{ t('goldTransactionTask.frozenBalance') }}:
                  {{ row.lockGameCoin }}
                </div>
              </div>

              <div v-else>{{ row.amount }}</div>
            </template>

            <template #gameCoinValidityDaysSlot="{ row }">
              <GameCoinValidityInfo :row="row" />
            </template>

            <template #showPopupSlot="{ row }">
              <div v-if="row.operationType === 1">
                <template
                  v-if="
                    row.unLockGameCoinPop !== null ||
                    row.lockGameCoinPop !== null
                  "
                >
                  <div v-if="row.unLockGameCoinPop !== null">
                    {{ t('goldTransactionTask.unLockGameCoinShowPopup') }}:
                    {{
                      row.unLockGameCoinPop ? t('common.yes') : t('common.no')
                    }}
                  </div>

                  <div v-if="row.lockGameCoinPop !== null">
                    {{ t('goldTransactionTask.lockGameCoinShowPopup') }}:
                    {{ row.lockGameCoinPop ? t('common.yes') : t('common.no') }}
                  </div>
                </template>

                <span v-else>/</span>
              </div>

              <span v-else>/</span>
            </template>

            <template #afterBalance="{ row }">
              <el-text
                v-if="row.afterBalance < 0"
                type="danger"
              >
                {{ row.afterBalance }}
              </el-text>

              <span v-else>{{ row.afterBalance }}</span>
            </template>
          </PureTable>
        </div>

        <div
          v-if="uploadResult.successCount > 0"
          class="mt-4"
        >
          <el-text type="success">
            {{ $t('goldTransactionTask.successData') }}
          </el-text>

          <PureTable
            border
            row-key="id"
            align-whole="center"
            :data="uploadResult.successData"
            :columns="showTableColumns('success')"
          >
            <template #amountSlot="{ row }">
              <div v-if="row.currencyType === 2">
                <div>
                  {{ t('goldTransactionTask.availableBalance') }}:
                  {{ row.withdrawableChangeAmount }}
                </div>

                <div>
                  {{ t('goldTransactionTask.frozenBalance') }}:
                  {{ row.delayedChangeAmount }}
                </div>
              </div>

              <div v-else-if="row.currencyType === 4">
                <div v-if="row.unLockGameCoin !== null">
                  {{ t('goldTransactionTask.availableBalance') }}:
                  {{ row.unLockGameCoin }}
                </div>

                <div v-if="row.lockGameCoin !== null">
                  {{ t('goldTransactionTask.frozenBalance') }}:
                  {{ row.lockGameCoin }}
                </div>
              </div>

              <div v-else>{{ row.amount }}</div>
            </template>

            <template #gameCoinValidityDaysSlot="{ row }">
              <GameCoinValidityInfo :row="row" />
            </template>

            <template #showPopupSlot="{ row }">
              <div v-if="row.operationType === 1">
                <template
                  v-if="
                    row.unLockGameCoinPop !== null ||
                    row.lockGameCoinPop !== null
                  "
                >
                  <div v-if="row.unLockGameCoinPop !== null">
                    {{ t('goldTransactionTask.unLockGameCoinShowPopup') }}:
                    {{
                      row.unLockGameCoinPop ? t('common.yes') : t('common.no')
                    }}
                  </div>

                  <div v-if="row.lockGameCoinPop !== null">
                    {{ t('goldTransactionTask.lockGameCoinShowPopup') }}:
                    {{ row.lockGameCoinPop ? t('common.yes') : t('common.no') }}
                  </div>
                </template>

                <span v-else>/</span>
              </div>

              <span v-else>/</span>
            </template>

            <template #afterBalance="{ row }">
              <el-text
                v-if="row.afterBalance < 0"
                type="danger"
              >
                {{ row.afterBalance }}
              </el-text>

              <span v-else>{{ row.afterBalance }}</span>
            </template>
          </PureTable>
        </div>
      </div>

      <div v-else>
        <el-empty :description="t('goldTransactionTask.noUploadResult')" />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <CustomButton
          preset="close"
          @click="handleClose"
        />

        <CustomButton
          preset="confirm"
          :disabled="!uploadResult?.importToken"
          :loading="importConfirmLoading"
          @click="handleConfirm"
        />
      </div>
    </template>
  </el-dialog>
</template>
