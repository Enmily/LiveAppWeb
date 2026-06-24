<script setup lang="ts">
import { computed, ref } from 'vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

import type { FormRules } from 'element-plus'
import { generateSalarySettlement } from '@/api/wallet/salarySettlementRecord'

defineOptions({
  name: 'SalarySettlementGenerateModal'
})

const emit = defineEmits<{
  ok: []
}>()

const visible = ref(false)
const confirmLoading = ref(false)
const formRef = ref<ElFormInstance>()
const region = ref('')

const form = ref({
  operatorName: '',
  remark: ''
})

const title = computed(() => t('salarySettlementRecord.generate.title'))

const rules: FormRules = {
  operatorName: [
    { required: true, message: t('validator.required'), trigger: 'blur' }
  ]
}

const resetForm = () => {
  region.value = ''
  form.value = { operatorName: '', remark: '' }
  formRef.value?.clearValidate()
}

const open = (regionCode: string) => {
  region.value = regionCode
  form.value = { operatorName: '', remark: '' }
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleOk = async () => {
  try {
    await formRef.value?.validate()
    confirmLoading.value = true

    const res = await generateSalarySettlement({
      region: region.value,
      remark: form.value.remark.trim() || undefined,
      operatorName: form.value.operatorName.trim()
    })

    if (res.resultCode === 1) {
      message(t('salarySettlementRecord.generate.success'), { type: 'success' })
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
    width="480px"
    destroy-on-close
    @close="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="80px"
    >
      <el-form-item :label="t('salarySettlementRecord.region')">
        <span>{{ region }}</span>
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.generate.signature')"
        prop="operatorName"
      >
        <el-input
          v-model="form.operatorName"
          maxlength="50"
          :placeholder="
            t('salarySettlementRecord.generate.signaturePlaceholder')
          "
        />
      </el-form-item>

      <el-form-item
        :label="t('salarySettlementRecord.generate.remark')"
        prop="remark"
      >
        <el-input
          v-model="form.remark"
          type="textarea"
          :rows="3"
          maxlength="200"
          show-word-limit
          :placeholder="t('salarySettlementRecord.generate.remarkPlaceholder')"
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
