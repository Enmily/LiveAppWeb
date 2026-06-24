<script setup lang="ts">
import { computed, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import type { ConfirmApplyResult } from '../types'
import type { FormRules } from 'element-plus'
import { confirmSalarySettlementApply } from '@/api/wallet/salarySettlementRecord'
import { useUserStore } from '@/store/modules/user'

defineOptions({
  name: 'SalarySettlementApplyConfirmModal'
})

const emit = defineEmits<{
  ok: [result: ConfirmApplyResult]
}>()

const userStore = useUserStore()
const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()

const context = ref({
  region: '',
  settleStartTime: ''
})

const form = ref({
  verifyCode: ''
})

const title = computed(() => t('salarySettlementRecord.apply.title'))

const rules: FormRules = {
  verifyCode: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const resetForm = () => {
  context.value = { region: '', settleStartTime: '' }
  form.value = { verifyCode: '' }
  formRef.value?.clearValidate()
}

const open = (params: { region: string; settleStartTime: string }) => {
  context.value = { ...params }
  form.value = { verifyCode: '' }
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const res = await confirmSalarySettlementApply({
      region: context.value.region,
      settleStartTime: context.value.settleStartTime,
      verifyCode: form.value.verifyCode.trim(),
      operator: userStore.user?.username || ''
    })

    const applyResult = res.result || res.data
    const isSuccess = res.resultCode === 1 || res.success === true

    if (isSuccess && applyResult) {
      message(t('salarySettlementRecord.apply.success'), { type: 'success' })
      visible.value = false
      emit('ok', applyResult)
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    if (error !== false) {
      message(t('operation.failed'), { type: 'error' })
    }
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="480px"
    :close-on-click-modal="false"
    destroy-on-close
    @close="resetForm"
  >
    <p class="mb-4 text-sm text-gray-500">
      {{ t('salarySettlementRecord.apply.codeSentHint') }}
    </p>

    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="90px"
    >
      <el-form-item
        :label="t('salarySettlementRecord.apply.verifyCode')"
        prop="verifyCode"
      >
        <el-input
          v-model="form.verifyCode"
          maxlength="6"
          :placeholder="t('salarySettlementRecord.apply.verifyCodePlaceholder')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        scene="footer"
        @click="close"
      >
        {{ t('buttons.cancel') }}
      </CustomButton>

      <CustomButton
        preset="confirm"
        scene="footer"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('salarySettlementRecord.apply.confirmSend') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
