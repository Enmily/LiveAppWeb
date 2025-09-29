<script setup lang="ts">
import { ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  IsThresholdStatus,
  OperationManageItem,
  ResultCode,
  isLockStatus
} from '../types'
import { computed, ref, watch } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { unlockUserGameCoin } from '@/api/game/operationManage'

defineOptions({
  name: 'OperationManageModal'
})

const emits = defineEmits<{
  confirm: []
  cancel: []
}>()

const visible = ref(false)
const loading = ref(false)
const formRef = ref<FormInstance>()
const originalData = ref<OperationManageItem | null>(null)

const initFormData = {
  isThreshold: IsThresholdStatus.NO,
  threshold: 0,
  isLock: isLockStatus.LOCKED
}
// 表单数据
const formData = ref({
  ...initFormData
})

// 计算剩余未解锁金额
const remainingUnlockedAmount = computed(() => {
  if (
    !originalData.value ||
    originalData.value.isLock === isLockStatus.UNLOCKED
  ) {
    return 0
  }
  return originalData.value.amount
})

// 互斥逻辑：门槛修改和解锁不能同时选择
const isThresholdDisabled = computed(
  () => formData.value.isLock === isLockStatus.UNLOCKED
)
const isUnlockDisabled = computed(
  () => formData.value.isThreshold === IsThresholdStatus.YES
)

// 监听状态变化，实现互斥逻辑
watch(
  () => formData.value.isThreshold,
  newValue => {
    if (newValue && formData.value.isLock) {
      formData.value.isLock = isLockStatus.LOCKED
    }
  }
)

watch(
  () => formData.value.isLock,
  newValue => {
    if (newValue === isLockStatus.UNLOCKED && formData.value.isThreshold) {
      formData.value.isThreshold = IsThresholdStatus.NO
    }
  }
)

// 监听门槛金额变化
watch(
  () => formData.value.threshold,
  newValue => {
    if (
      formData.value.isThreshold === IsThresholdStatus.YES &&
      newValue > remainingUnlockedAmount.value
    ) {
      message(
        t('game.operationManage.messages.thresholdTooHigh', {
          max: remainingUnlockedAmount.value
        }),
        { type: 'warning' }
      )
      formData.value.threshold = remainingUnlockedAmount.value
    }
  }
)

const rules: FormRules = {
  threshold: [
    {
      required: true,
      message: t('game.operationManage.validate.thresholdExceeded', {
        max: remainingUnlockedAmount.value
      }),
      trigger: 'blur'
    }
  ]
}

// 处理解锁确认
const handleUnlockConfirm = async () => {
  try {
    await ElMessageBox.confirm(
      t('game.operationManage.messages.unlockConfirm'),
      {
        type: 'warning',
        confirmButtonText: t('buttons.confirm'),
        cancelButtonText: t('buttons.cancel')
      }
    )
    return true // 用户确认解锁
  } catch (error) {
    return false // 用户取消解锁
  }
}

const resetForm = () => {
  formRef.value?.resetFields()
  formData.value = {
    ...initFormData
  }
}

const open = (row: OperationManageItem) => {
  visible.value = true
  originalData.value = row

  // 初始化表单数据
  formData.value = {
    ...initFormData,
    threshold: row.amount,
    isLock: row.isLock
  }
}

const close = () => {
  resetForm()
  originalData.value = null
  visible.value = false
}

const handleConfirm = async () => {
  if (!formRef.value) {
    return
  }
  try {
    loading.value = true
    // 表单验证
    await formRef.value.validate()
    // 解锁操作 - 在这里进行二次确认
    if (formData.value.isLock === isLockStatus.UNLOCKED) {
      // 弹出二次确认对话框
      const confirmed = await handleUnlockConfirm()

      if (!confirmed) {
        // 用户取消了解锁操作
        loading.value = false
        return
      }
      await fetchConfirm()
    } else if (
      formData.value.isThreshold === IsThresholdStatus.YES &&
      formData.value.threshold !== originalData.value?.amount
    ) {
      // 门槛金额修改
      await fetchConfirm()
    } else {
      // 没有进行任何操作
      message(t('game.operationManage.messages.noChanges'), { type: 'warning' })
      return
    }

    close()
    emits('confirm')
  } catch (error) {
    console.error(t('game.operationManage.tips.operationFailed'), error)
    message(t('game.operationManage.messages.editFailed'), { type: 'error' })
  } finally {
    loading.value = false
  }
}
const fetchConfirm = async () => {
  // 执行解锁操作
  const result = await unlockUserGameCoin({
    id: originalData.value!.id,
    isThreshold: formData.value.isThreshold,
    isLock: formData.value.isLock,
    threshold:
      formData.value.isThreshold === IsThresholdStatus.YES
        ? formData.value.threshold
        : undefined
  })

  // 检查结果
  if (result.resultCode === ResultCode.ERROR) {
    message(result.message || t('game.operationManage.messages.editFailed'), {
      type: 'error'
    })
    return
  }
  // 成功消息
  message(t('common.editSuccess'), {
    type: 'success'
  })
}

const handleCancel = () => {
  close()
  emits('cancel')
}

defineExpose({
  open,
  close
})
</script>

<template>
  <el-dialog
    v-model="visible"
    width="500px"
    :title="t('game.operationManage.edit')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="140px"
      label-position="left"
    >
      <!-- 是否修改门槛 -->
      <el-form-item :label="t('game.operationManage.isThreshold') + '：'">
        <el-radio-group
          v-model="formData.isThreshold"
          :disabled="isThresholdDisabled"
          class="flex items-center gap-2.5"
        >
          <el-radio :value="IsThresholdStatus.NO">
            {{ t('game.operationManage.options.no') }}
          </el-radio>

          <el-radio :value="IsThresholdStatus.YES">
            {{ t('game.operationManage.options.modifyTo') }}
          </el-radio>
        </el-radio-group>

        <!-- 门槛金额输入框 -->
        <el-form-item
          v-if="formData.isThreshold"
          prop="threshold"
          class="mt-2.5 mb-0"
        >
          <el-input-number
            v-model="formData.threshold"
            :min="0"
            :max="remainingUnlockedAmount"
            :precision="0"
            class="w-50"
            :placeholder="t('game.operationManage.placeholder.amount')"
          />

          <div class="text-xs text-gray-500 mt-1">
            {{
              t('game.operationManage.tips.maxThreshold', {
                max: remainingUnlockedAmount
              })
            }}
          </div>
        </el-form-item>
      </el-form-item>

      <!-- 是否解锁 -->
      <!-- <el-form-item
        :label="t('game.operationManage.isLock')"
        prop="isLock"
      >
        <el-radio-group
          v-model="formData.isLock"
          :disabled="
            originalData?.isLock === isLockStatus.UNLOCKED || isUnlockDisabled
          "
          class="flex items-center gap-2.5"
        >
          <el-radio :value="isLockStatus.LOCKED">
            {{ t('game.operationManage.options.notUnlock') }}
          </el-radio>

          <el-radio :value="isLockStatus.UNLOCKED">
            {{ t('game.operationManage.options.unlock') }}
          </el-radio>
        </el-radio-group>

        <div
          v-if="originalData?.isLock === isLockStatus.UNLOCKED"
          class="text-xs ml-1 leading-relaxed text-red-500"
        >
          {{ t('game.operationManage.tips.alreadyUnlocked') }}
        </div>

        <div
          v-else-if="isUnlockDisabled"
          class="text-xs ml-1 leading-relaxed text-red-500"
        >
          {{ t('game.operationManage.tips.cannotUnlockWhenModifying') }}
        </div>

        <div
          v-else-if="formData.isLock"
          class="text-xs ml-1 leading-relaxed"
        >
          ({{ t('game.operationManage.messages.systemNotification') }})
        </div>
      </el-form-item> -->
    </el-form>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="handleCancel">
          {{ t('game.operationManage.buttons.close') }}
        </el-button>

        <el-button
          type="primary"
          :loading="loading"
          @click="handleConfirm"
        >
          {{ t('game.operationManage.buttons.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.el-form-item {
  margin-bottom: 20px;
}
</style>
