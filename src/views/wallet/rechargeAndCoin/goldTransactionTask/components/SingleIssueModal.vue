<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  getApproverOptionsApi,
  getUserBalance,
  postSingleGoldTransactionTask,
  validateTargetUserId
} from '@/api/wallet/goldTransactionTask'
import {
  getGoldOperationType,
  getGoldTypeOptions,
  getOperationReasonOptions,
  getPayTypeOperation
} from '../pageConfig'
import { ElMessageBox } from 'element-plus'
import { filterEmptyParams } from '@kiti/utils'
import { hasAuth } from '@/router/utils'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useUserStoreHook } from '@/store/modules/user'

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const seniorOptions = ref([])
const userStore = useUserStoreHook()

const filterDefaults = () => ({
  operationChannelCode: null,
  targetUserId: null,
  currencyType: null,
  operationType: null,
  operationReasonCode: null,
  operationChannelCustom: null, // 自定义买入渠道输入值
  operationReasonCustom: null, // 自定义操作原因输入值
  amount: null,
  operationTitle: null,
  withdrawableChangeAmount: 0,
  delayedChangeAmount: 0,
  approver: null
})

const formModel = ref(filterDefaults())
const validationResult = ref<{ currencyTypeOptions: any[] } | null>(null)
const isValidatingUserId = ref(false)
const userBalance = ref(null)

const formRules: ElFormRules = {
  targetUserId: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseSelectObjectId')
    }
  ],
  operationChannelCustom: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseInputOperationChannelCustom')
    }
  ],
  operationReasonCustom: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseInputOperationReasonCustom')
    }
  ],
  currencyType: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseSelectCurrencyType')
    }
  ],
  operationType: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseSelectOperationType')
    }
  ],
  operationReasonCode: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseSelectOperationReason')
    }
  ],
  amount: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseInputPositiveInteger')
    }
  ],
  operationTitle: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseInputOperationTitle')
    }
  ],
  approver: [
    {
      required: true,
      message: t('goldTransactionTask.pleaseInputApproveName')
    }
  ]
}

const props = defineProps<{
  handlePageList: () => void
}>()

// 验证对象ID的函数
const handleValidateUserId = async () => {
  if (!formModel.value.targetUserId) {
    validationResult.value = null
    return
  }

  isValidatingUserId.value = true
  try {
    let validateResponse = await validateTargetUserId({
      idNum: formModel.value.targetUserId
    })

    if (validateResponse.resultCode === 1) {
      validationResult.value = validateResponse.result
    } else {
      validationResult.value = null
      message(t('goldTransactionTask.thatUserDoesNotExist'), { type: 'error' })
    }
  } catch (error) {
    message(t('goldTransactionTask.validateUserIdError'), { type: 'error' })
  } finally {
    isValidatingUserId.value = false
  }
}

// 如果是金币，获取最大可扣值
const handleCurrencyTypeChange = async () => {
  if (!formModel.value.targetUserId) {
    userBalance.value = null
    return
  }

  try {
    let balanceResponse = await getUserBalance({
      idNum: formModel.value.targetUserId
    })

    if (balanceResponse.resultCode === 1) {
      userBalance.value = balanceResponse.result
    }
  } catch (error) {
    message(t('goldTransactionTask.getUserBalanceError'), { type: 'error' })
  } finally {
    isValidatingUserId.value = false
  }
}

// 动态获取货币类型选项（优先使用验证结果）
const currencyTypeOptions = computed(() =>
  getGoldTypeOptions(validationResult.value)
)

// 动态获取操作原因选项
const operationReasonOptions = computed(() =>
  getOperationReasonOptions(
    formModel.value.currencyType,
    formModel.value.operationType
  )
)

// 监听货币类型和货币增减的变化，自动设置操作原因默认值
watch(
  [() => formModel.value.currencyType, () => formModel.value.operationType],
  ([currencyType, operationType]) => {
    // 当货币类型是币商金币(3)且货币增减是增加(1)时，操作原因默认选中"官方发放"
    if (currencyType === 3 && operationType === 1) {
      formModel.value.operationReasonCode = 'MERCHANT_GOLD_INC_OFFICIAL_GRANT'
    }
    // 当货币类型是币商金币(3)且货币增减是减少(2)时，操作原因默认选中"后台扣除"
    else if (currencyType === 3 && operationType === 2) {
      formModel.value.operationReasonCode =
        'MERCHANT_GOLD_DEC_BACKOFFICE_DEDUCT'
    }
  },
  { immediate: true }
)

// 动态获取买入渠道选项
const payTypeOptions = computed(() =>
  getPayTypeOperation(formModel.value.operationType)
)

const getSeniorOptions = async () => {
  const res = await getApproverOptionsApi({
    pageNo: 1,
    pageSize: 1000,
    roles:
      window.location.host.includes('test') ||
      window.location.host.includes('localhost')
        ? '1957627208566259713'
        : '1958145355454263297'
  })

  seniorOptions.value = (res?.result?.records || []).map(
    (item: { username: string; userId: string }) => ({
      label: item.username,
      value: item.userId
    })
  )
}

// 看下要不要加select remote filter
onMounted(async () => {
  await getSeniorOptions()
})

const approverOptions = computed(() => {
  if (hasAuth('content:juniorApproverList:goldTransactionTask')) {
    return seniorOptions.value
  }
  if (hasAuth('content:hrApproverList:goldTransactionTask')) {
    return [
      {
        label: 'zhangluyi',
        value:
          window.location.host.includes('test') ||
          window.location.host.includes('localhost')
            ? 'user_1761138588678'
            : 'user_1761138651601'
      }
    ]
  }
  return []
})

const selectedApprover = computed(() =>
  approverOptions.value.find(item => item.value === formModel.value.approver)
)

// HR权限默认审批人自动回填（zhangluyi）
const defaultHrApproverId = computed(() =>
  window.location.host.includes('test') ||
  window.location.host.includes('localhost')
    ? 'user_1761138588678'
    : 'user_1761138651601'
)

// 弹窗打开时，如果仅有HR权限则默认回填审批人
watch(
  () => visible.value,
  isVisible => {
    if (
      isVisible &&
      hasAuth('content:hrApproverList:goldTransactionTask') &&
      !hasAuth('content:juniorApproverList:goldTransactionTask') &&
      !formModel.value.approver
    ) {
      formModel.value.approver = defaultHrApproverId.value
    }
  }
)

// 计算总变动数额
const totalChangeAmount = computed(
  () =>
    formModel.value.withdrawableChangeAmount +
    formModel.value.delayedChangeAmount
)

// 监听货币类型和操作类型变化，清空操作原因（币商金币除外）
watch(
  () => [formModel.value.currencyType, formModel.value.operationType],
  ([currencyType]) => {
    // 如果不是币商金币，则清空操作原因
    if (currencyType !== 3) {
      formModel.value.operationReasonCode = null
    }
  }
)

// 选择对象变更时，清空：货币类型、货币增减、操作原因、买入渠道、变动数额
watch(
  () => formModel.value.targetUserId,
  () => {
    formModel.value.currencyType = null
    formModel.value.operationType = null
    formModel.value.operationReasonCode = null
    formModel.value.operationChannelCode = null
    formModel.value.operationChannelCustom = null
    formModel.value.operationReasonCustom = null
    formModel.value.amount = null
    formModel.value.withdrawableChangeAmount = 0
    formModel.value.delayedChangeAmount = 0
    userBalance.value = null
  }
)

// 货币类型变更时，清空：货币增减、操作原因、买入渠道、变动数额
watch(
  () => formModel.value.currencyType,
  () => {
    formModel.value.operationType = null
    formModel.value.operationReasonCode = null
    formModel.value.operationChannelCode = null
    formModel.value.operationChannelCustom = null
    formModel.value.operationReasonCustom = null
    formModel.value.amount = null
    formModel.value.withdrawableChangeAmount = 0
    formModel.value.delayedChangeAmount = 0
  }
)

// 监听买入渠道和操作原因变化，当条件不满足时清空自定义输入值
watch(
  () => [
    formModel.value.operationChannelCode,
    formModel.value.operationReasonCode,
    formModel.value.currencyType
  ],
  () => {
    const shouldShowCustomInput =
      formModel.value.operationChannelCode === 'custom' ||
      formModel.value.operationReasonCode === 'custom'

    if (!shouldShowCustomInput) {
      formModel.value.operationChannelCustom = null
      formModel.value.operationReasonCustom = null
    }
  }
)

const open = () => {
  visible.value = true
}

const handleReset = () => {
  formRef.value?.resetFields()
  formModel.value = filterDefaults()
  validationResult.value = null
  userBalance.value = null

  // 如果仅有HR权限，重置后也自动回填默认审批人
  if (
    hasAuth('content:hrApproverList:goldTransactionTask') &&
    !hasAuth('content:juniorApproverList:goldTransactionTask')
  ) {
    formModel.value.approver = defaultHrApproverId.value
  }
}

const handleCancel = () => {
  handleReset()
  visible.value = false
}

const handleConfirm = async () => {
  // 设置加载状态
  confirmLoading.value = true

  try {
    const submitData: Record<string, any> = {
      ...formModel.value
    }

    if (formModel.value.currencyType === 2) {
      submitData.amount = totalChangeAmount.value
    }

    if (
      formModel.value.currencyType === 1 ||
      formModel.value.operationType === 3
    ) {
      delete submitData.delayedChangeAmount
      delete submitData.withdrawableChangeAmount
    }

    // 操作原因选自定义的处理
    if (formModel.value.operationReasonCode === 'custom') {
      if (
        formModel.value.currencyType === 1 &&
        formModel.value.operationType === 1
      ) {
        submitData.operationReasonCode = 'GOLD_INC_CUSTOM'
      } else if (
        formModel.value.currencyType === 1 &&
        formModel.value.operationType === 2
      ) {
        submitData.operationReasonCode = 'GOLD_DEC_CUSTOM'
      } else if (
        formModel.value.currencyType === 2 &&
        formModel.value.operationType === 1
      ) {
        submitData.operationReasonCode = 'POINT_INC_CUSTOM'
      } else if (
        formModel.value.currencyType === 2 &&
        formModel.value.operationType === 2
      ) {
        submitData.operationReasonCode = 'POINT_DEC_CUSTOM'
      }
    }

    // 渠道选自定义处理
    if (formModel.value.operationChannelCode === 'custom') {
      if (
        formModel.value.currencyType === 3 &&
        formModel.value.operationType === 1
      ) {
        submitData.operationChannelCode = 'MG_INC_CHANNEL_CUSTOM'
      } else if (
        formModel.value.currencyType === 3 &&
        formModel.value.operationType === 2
      ) {
        submitData.operationChannelCode = 'MG_DEC_CHANNEL_CUSTOM'
      }
    }

    submitData.approverId = selectedApprover.value?.value
    submitData.approverName = selectedApprover.value?.label

    const res: any = await postSingleGoldTransactionTask(
      filterEmptyParams(submitData)
    )

    if (res.resultCode === 1) {
      if (res.result?.currencyType === 1 && res.result?.operationType === 2) {
        message(
          `${res.result?.targetUserIdNum}的金币余额已被扣为${res.result?.afterAmount}`,
          {
            type: 'warning',
            duration: 5000
          }
        )
      } else {
        message(res.message, { type: 'success' })
      }
      handleCancel()
      props.handlePageList()
    } else if (res.resultCode === 500 && res.subCode === 0) {
      handleCurrencyTypeChange()
    } else {
      message(res.message, { type: 'warning' })
    }
  } catch (e) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

const handleOk = async () => {
  if (!formRef.value) {
    return
  }

  try {
    await formRef.value.validate()
  } catch (e) {
    console.error('表单校验失败:', e)
    return
  }

  if (
    formModel.value.currencyType === 1 &&
    formModel.value.operationType === 2 &&
    userBalance.value &&
    userBalance.value.gold !== null
  ) {
    const balance = userBalance.value.gold - formModel.value.amount

    if (balance < 0) {
      ElMessageBox.confirm(
        `${formModel.value.targetUserId}的余额不足，是否需要扣为负数？`,
        t('goldTransactionTask.prompt'),
        {
          confirmButtonText: t('buttons.confirm'),
          cancelButtonText: t('buttons.cancel'),
          type: 'warning'
        }
      )
        .then(() => {
          handleConfirm()
        })
        .catch(() => {
          // 关闭弹窗
          handleCancel()
        })
      return
    }
    handleConfirm()
  } else {
    handleConfirm()
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('goldTransactionTask.singleIssue')"
    width="800px"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form
      ref="formRef"
      :model="formModel"
      :rules="formRules"
      label-width="auto"
      class="gender-form"
    >
      <el-form-item
        :label="t('goldTransactionTask.selectObjectId')"
        prop="targetUserId"
      >
        <el-input
          v-model="formModel.targetUserId"
          :placeholder="t('goldTransactionTask.pleaseInputUserId')"
          :loading="isValidatingUserId"
          @blur="handleValidateUserId"
        />
      </el-form-item>

      <el-form-item
        :label="t('goldTransactionTask.currencyType')"
        prop="currencyType"
      >
        <el-select
          v-model="formModel.currencyType"
          @change="handleCurrencyTypeChange"
        >
          <el-option
            v-for="item in currencyTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('goldTransactionTask.operationType')"
        prop="operationType"
      >
        <el-select v-model="formModel.operationType">
          <el-option
            v-for="item in getGoldOperationType()"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        :label="t('goldTransactionTask.operationReason')"
        prop="operationReasonCode"
      >
        <el-select v-model="formModel.operationReasonCode">
          <el-option
            v-for="item in operationReasonOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="formModel.currencyType === 3"
        :label="t('goldTransactionTask.payType')"
        prop="operationChannelCode"
      >
        <el-select v-model="formModel.operationChannelCode">
          <el-option
            v-for="item in payTypeOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>

      <!-- 自定义买入渠道输入框 -->
      <el-form-item
        v-if="formModel.operationChannelCode === 'custom'"
        :label="t('goldTransactionTask.customPayType')"
        prop="operationChannelCustom"
      >
        <el-input
          v-model="formModel.operationChannelCustom"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <!-- 自定义操作原因 -->
      <el-form-item
        v-if="formModel.operationReasonCode === 'custom'"
        :label="t('goldTransactionTask.customOperationReason')"
        prop="operationReasonCustom"
      >
        <el-input
          v-model="formModel.operationReasonCustom"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <el-form-item
        v-if="formModel.currencyType === 1"
        :label="t('goldTransactionTask.amount')"
        prop="amount"
      >
        <div class="flex items-center">
          <el-input-number
            v-model="formModel.amount"
            controls-position="right"
            :disabled="!formModel.operationType"
            :placeholder="t('common.pleaseInput')"
          />
        </div>

        <span
          v-if="formModel.operationType === 2"
          class="ml-2 text-gray-500"
        >
          {{ t('goldTransactionTask.balance') }}：{{ userBalance?.gold || 0 }}
        </span>
      </el-form-item>

      <el-form-item
        v-if="formModel.currencyType === 2"
        :label="t('goldTransactionTask.amount')"
        class="amount-label"
      >
        <!-- <el-row class="mb-2">变动数额：xx</el-row> -->

        <el-row class="mb-2">
          <span class="mr-2">
            {{ t('goldTransactionTask.availableBalance') }}
          </span>

          <el-input-number
            v-model="formModel.withdrawableChangeAmount"
            :min="0"
            controls-position="right"
            :placeholder="t('goldTransactionTask.pleaseInputPositiveInteger')"
            :max="
              formModel.operationType === 2 &&
              userBalance &&
              userBalance.withdrawablePoints
                ? userBalance.withdrawablePoints
                : undefined
            "
          />

          <span
            v-if="formModel.operationType === 2"
            class="ml-2 text-gray-500"
          >
            {{ t('goldTransactionTask.maxDeductibleAmount') }}：{{
              userBalance?.withdrawablePoints || 0
            }}
          </span>
        </el-row>

        <el-row v-if="!userStore.user.roles?.includes('hrPerson')">
          <span class="mr-2">{{ t('goldTransactionTask.frozenBalance') }}</span>

          <el-input-number
            v-model="formModel.delayedChangeAmount"
            :min="0"
            controls-position="right"
            :placeholder="t('goldTransactionTask.pleaseInputPositiveInteger')"
            :max="
              formModel.operationType === 2 &&
              userBalance &&
              userBalance.delayedPoints
                ? userBalance.delayedPoints
                : undefined
            "
          />

          <span
            v-if="formModel.operationType === 2"
            class="ml-2 text-gray-500"
          >
            {{ t('goldTransactionTask.maxDeductibleAmount') }}：{{
              userBalance?.delayedPoints || 0
            }}
          </span>
        </el-row>

        <!-- <el-row class="mb-2">
          <span class="mr-2">变动数额</span>

          <span>{{ totalChangeAmount }}</span>
        </el-row> -->
      </el-form-item>

      <el-form-item
        v-if="formModel.currencyType === 3"
        :label="t('goldTransactionTask.amount')"
        prop="amount"
      >
        <div class="flex items-center">
          <el-input-number
            v-model="formModel.amount"
            controls-position="right"
            :disabled="!formModel.operationType"
            :placeholder="t('common.pleaseInput')"
            :max="
              formModel.operationType === 2 &&
              userBalance &&
              userBalance.merchantGold
                ? userBalance.merchantGold
                : undefined
            "
          />

          <span
            v-if="formModel.operationType === 2"
            class="ml-2 text-gray-500"
          >
            {{ t('goldTransactionTask.maxDeductibleAmount') }}：{{
              userBalance?.merchantGold || 0
            }}
          </span>
        </div>
      </el-form-item>

      <!-- 游戏币相关的 不在本期做 4的枚举值待确认 减少
      <el-form-item
        v-if="formModel.currencyType === 4 && formModel.operationType === 2"
        label="变动数额"
        prop="amount4"
      >
        <div class="flex items-center">
          <el-radio-group v-model="formModel.radio1">
            <el-radio
              value="1"
              size="large"
            >
              解锁余额
              <el-input-number
                v-model="formModel.unlockAmount"
                :min="1"
                controls-position="right"
                :disabled="!formModel.operationType"
                placeholder="请输入正整数"
                :max="userBalance ? userBalance : undefined"
              />

              <span class="ml-2 text-gray-500">
                最大可扣：{{ userBalance }}
              </span>
            </el-radio>

            <el-radio
              value="2"
              size="large"
            >
              冻结余额
              <el-input-number
                v-model="formModel.freezeAmount"
                :min="1"
                controls-position="right"
                :disabled="!formModel.operationType"
                placeholder="请输入正整数"
                :max="userBalance ? userBalance : undefined"
              />

              <span class="ml-2 text-gray-500">
                最大可扣：{{ userBalance }}
              </span>
            </el-radio>
          </el-radio-group>
        </div>
      </el-form-item>

      4的枚举值待确认 增加
      <el-form-item
        v-if="formModel.currencyType === 4 && formModel.operationType === 1"
        label="变动数额"
        prop="amount4"
      >
        <div class="flex items-center">
          <el-radio-group
            v-model="formModel.radio1"
            style="height: 200px"
          >
            <el-radio
              value="1"
              size="large"
              class="addAmountSty"
            >
              解锁余额
              <el-input-number
                v-model="formModel.unlockAmount"
                :min="1"
                controls-position="right"
                :disabled="!formModel.operationType"
                placeholder="请输入正整数"
                :max="userBalance ? userBalance : undefined"
              />

              <el-form-item
                label="是否弹窗"
                prop="amount4"
              >
                <el-radio-group
                  v-model="formModel.radio1"
                  class="noMarginTop"
                >
                  <el-radio
                    value="1"
                    size="large"
                  >
                    是
                  </el-radio>

                  <el-radio
                    value="1"
                    size="large"
                  >
                    否
                  </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-radio>

            <el-radio
              value="2"
              size="large"
              class="freeAmountSty"
            >
              冻结余额
              <el-input-number
                v-model="formModel.freezeAmount"
                :min="1"
                controls-position="right"
                :disabled="!formModel.operationType"
                placeholder="请输入正整数"
                :max="userBalance ? userBalance : undefined"
              />

              <el-form-item
                label="有效期"
                prop="amount4"
              >
                <el-radio-group
                  v-model="formModel.radio1"
                  class="noMarginTop"
                >
                  <el-radio
                    value="1"
                    size="large"
                  >
                    永久
                  </el-radio>

                  <el-radio
                    value="2"
                    size="large"
                  >
                    展示日期选择器 选择一个时间区间
                    <el-date-picker
                      v-model="formModel.value1"
                      type="daterange"
                    />
                  </el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item
                label="是否弹窗"
                prop="amount4"
              >
                <el-radio-group
                  v-model="formModel.radio1"
                  class="noMarginTop"
                >
                  <el-radio
                    value="1"
                    size="large"
                  >
                    是
                  </el-radio>

                  <el-radio
                    value="1"
                    size="large"
                  >
                    否
                  </el-radio>
                </el-radio-group>
              </el-form-item>
            </el-radio>
          </el-radio-group>
        </div>
      </el-form-item> -->

      <el-form-item
        :label="t('goldTransactionTask.operationTitle')"
        prop="operationTitle"
      >
        <el-input
          v-model="formModel.operationTitle"
          :placeholder="t('common.pleaseInput')"
        />
      </el-form-item>

      <el-form-item
        v-if="
          hasAuth('content:juniorApproverList:goldTransactionTask') ||
          hasAuth('content:hrApproverList:goldTransactionTask')
        "
        :label="t('goldTransactionTask.approveName')"
        prop="approver"
      >
        <el-select v-model="formModel.approver">
          <el-option
            v-for="item in approverOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          type="info"
          @click="handleReset"
        >
          {{ t('goldTransactionTask.reset') }}
        </el-button>

        <!-- 只有高级的人展示按钮 -->
        <el-button
          v-if="hasAuth('btn:confirmIssue:goldTransactionTask')"
          type="primary"
          :loading="confirmLoading"
          @click="handleOk()"
        >
          {{ t('buttons.confirm') }}
        </el-button>

        <!-- 只有初级的人展示按钮 -->
        <el-button
          v-else-if="hasAuth('btn:confirmApproval:goldTransactionTask')"
          type="warning"
          :loading="confirmLoading"
          @click="handleOk()"
        >
          {{ t('goldTransactionTask.submitApprovalBtn') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.amount-label :deep(.el-form-item__content) {
  flex-direction: column;
  align-content: flex-start;
}
</style>
