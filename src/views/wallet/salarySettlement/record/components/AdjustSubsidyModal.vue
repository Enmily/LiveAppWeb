<script setup lang="ts">
import { computed, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import type { AdjustSubsidyPayload, SalarySettlementRecordRow } from '../types'
import type { FormRules } from 'element-plus'
import { adjustSalarySettlementSubsidy } from '@/api/wallet/salarySettlementRecord'
import { useUserStore } from '@/store/modules/user'

defineOptions({
  name: 'SalarySettlementAdjustSubsidyModal'
})

const emit = defineEmits<{
  ok: []
}>()

const userStore = useUserStore()
const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const currentRow = ref<SalarySettlementRecordRow | null>(null)

const form = ref({
  newSubsidyPoints: undefined as number | undefined,
  reason: ''
})

const title = computed(() => t('salarySettlementRecord.adjustSubsidy.title'))

const rules: FormRules = {
  newSubsidyPoints: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  reason: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const resetForm = () => {
  currentRow.value = null
  form.value = {
    newSubsidyPoints: undefined,
    reason: ''
  }
  formRef.value?.clearValidate()
}

const open = (row: SalarySettlementRecordRow) => {
  currentRow.value = row
  form.value = {
    newSubsidyPoints: row.subsidyPointsCurrent ?? 0,
    reason: ''
  }
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const payload: AdjustSubsidyPayload = {
      resultId: currentRow.value!.id,
      newSubsidyPoints: Number(form.value.newSubsidyPoints),
      reason: form.value.reason.trim(),
      operator: userStore.user?.username || ''
    }

    const res = await adjustSalarySettlementSubsidy(payload)

    if (res.resultCode === 1) {
      message(t('operation.success'), { type: 'success' })
      visible.value = false
      emit('ok')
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
    width="520px"
    destroy-on-close
    @close="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item
        :label="t('salarySettlementRecord.adjustSubsidy.newSubsidyPoints')"
        prop="newSubsidyPoints"
      >
        <el-input-number
          v-model="form.newSubsidyPoints"
          :min="0"
          :precision="4"
          class="w-full"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.adjustSubsidy.reason')"
        prop="reason"
      >
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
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
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>
