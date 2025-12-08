<script setup lang="ts">
import { type FormInstance, type FormRules } from 'element-plus'
import { OperationManageItem, ResultCode } from '../types'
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
  threshold: 0
}
// 表单数据
const formData = ref({
  ...initFormData
})

// 计算剩余未解锁金额
const remainingUnlockedAmount = computed(() => {
  if (!originalData.value) {
    return 0
  }
  return originalData.value.amount
})

// 监听门槛金额变化
watch(
  () => formData.value.threshold,
  newValue => {
    if (newValue > remainingUnlockedAmount.value) {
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
    threshold: row.amount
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
    // 门槛金额修改
    await fetchConfirm()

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
    amount: formData.value.threshold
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
    :title="t('game.operationManage.manualUnlock')"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-position="left"
    >
      <el-form-item :label="t('game.operationManage.threshold') + '：'">
        <el-form-item prop="threshold">
          <el-input-number
            v-model="formData.threshold"
            :min="0"
            :max="remainingUnlockedAmount"
            :precision="0"
            class="w-50"
            :placeholder="t('game.operationManage.placeholder.amount')"
          />

          <div class="text-xs text-gray-500 mt-1 ml-5">
            {{ t('game.operationManage.maxUnlockAmount') }}
            {{ remainingUnlockedAmount }}
          </div>
        </el-form-item>
      </el-form-item>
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
