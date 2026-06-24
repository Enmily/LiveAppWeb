<script setup lang="ts">
import { computed, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import type { AdjustLevelPayload, SalarySettlementRecordRow } from '../types'
import type { FormRules } from 'element-plus'
import { adjustSalarySettlementLevel } from '@/api/wallet/salarySettlementRecord'
import { useUserStore } from '@/store/modules/user'

defineOptions({
  name: 'SalarySettlementAdjustLevelModal'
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
  newLevel: undefined as number | undefined,
  newAnchorHourCommission: undefined as number | undefined,
  newAgentHourCommission: undefined as number | undefined,
  newSubsidyPoints: undefined as number | undefined,
  reason: ''
})

const title = computed(() => t('salarySettlementRecord.adjustLevel.title'))

const rules: FormRules = {
  newLevel: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  newAnchorHourCommission: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
  newAgentHourCommission: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ],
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
    newLevel: undefined,
    newAnchorHourCommission: undefined,
    newAgentHourCommission: undefined,
    newSubsidyPoints: undefined,
    reason: ''
  }
  formRef.value?.clearValidate()
}

const open = (row: SalarySettlementRecordRow) => {
  currentRow.value = row
  form.value = {
    newLevel: row.anchorLevelCurrent ?? 0,
    newAnchorHourCommission: row.anchorHourCommissionCurrent ?? 0,
    newAgentHourCommission: row.agentHourCommissionCurrent ?? 0,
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

    const payload: AdjustLevelPayload = {
      resultId: currentRow.value!.id,
      newLevel: Number(form.value.newLevel),
      newAnchorHourCommission: Number(form.value.newAnchorHourCommission),
      newAgentHourCommission: Number(form.value.newAgentHourCommission),
      newSubsidyPoints: Number(form.value.newSubsidyPoints),
      reason: form.value.reason.trim(),
      operator: userStore.user?.username || ''
    }

    const res = await adjustSalarySettlementLevel(payload)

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
        :label="t('salarySettlementRecord.adjustLevel.newLevel')"
        prop="newLevel"
      >
        <el-input-number
          v-model="form.newLevel"
          :min="0"
          :precision="0"
          class="w-full"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.adjustLevel.newAnchorHourCommission')"
        prop="newAnchorHourCommission"
      >
        <el-input-number
          v-model="form.newAnchorHourCommission"
          :min="0"
          :precision="4"
          class="w-full"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.adjustLevel.newAgentHourCommission')"
        prop="newAgentHourCommission"
      >
        <el-input-number
          v-model="form.newAgentHourCommission"
          :min="0"
          :precision="4"
          class="w-full"
          controls-position="right"
        />
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.adjustLevel.newSubsidyPoints')"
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
        :label="t('salarySettlementRecord.adjustLevel.reason')"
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
