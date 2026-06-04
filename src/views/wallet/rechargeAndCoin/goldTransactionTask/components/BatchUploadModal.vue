<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatToken, getToken } from '@/utils/auth'
import AxiosUpload from '@/components/common/AxiosUpload.vue'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useUserStoreHook } from '@/store/modules/user'

import BatchUploadPreviewModal from './BatchUploadPreviewModal.vue'

import { getDefaultGoldTypeOptions, getIdTypeOptions } from '../pageConfig'
import { CurrencyType } from '../types'

const emit = defineEmits<{
  refresh: []
}>()

const userStore = useUserStoreHook()
const visible = ref(false)
const uploadResult = ref<any>(null)
const uploadLoading = ref(false)
const batchUploadPreviewModalRef = ref<typeof BatchUploadPreviewModal>()
const uploadRef = ref()
const formRef = ref<ElFormInstance>()
const formModel = ref({
  currencyType: null,
  idType: 1
})

const formRules: ElFormRules = {
  currencyType: [
    {
      required: true,
      message: `${t('goldTransactionTask.pleaseSelectCurrencyType')}`
    }
  ]
}

const tokenHeader = ref({
  Authorization: formatToken(getToken().token || '')
})

const handleUploadBefore = () => {
  uploadLoading.value = true
  return true
}

const handleUploadSuccess = response => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()

  if (response.resultCode === 1) {
    batchUploadPreviewModalRef.value?.open(response)
  } else {
    message(response.message || `${t('goldTransactionTask.uploadFailed')}`, {
      type: 'error'
    })
  }
}

const selectOption = computed(() => {
  const isHr = userStore.user.roles?.includes('hrPerson')
  const idType = formModel.value.idType
  let options = getDefaultGoldTypeOptions()

  // idType=2 屏蔽 POINT 与 MERCHANT_GOLD
  if (idType === 2) {
    options = options.filter(
      o =>
        o.value !== CurrencyType.POINT &&
        o.value !== CurrencyType.MERCHANT_GOLD &&
        o.value !== CurrencyType.SVIP_POINT
    )
  }

  // hrPerson 仅可选择积分；若 idType=2，则无可选项
  if (isHr) {
    return idType === 2
      ? []
      : [
          {
            label: t('goldTransactionTask.goldType.integral'),
            value: CurrencyType.POINT
          }
        ]
  }

  return options
})

watch(
  () => formModel.value.idType,
  () => {
    const allowed = selectOption.value.map(o => o.value)

    if (!allowed.includes(formModel.value.currencyType as any)) {
      formModel.value.currencyType = undefined
    }
  }
)

const handleUploadError = (error: any) => {
  uploadLoading.value = false
  uploadRef.value?.clearFiles()
  message(error.message, { type: 'error' })
}

const open = () => {
  visible.value = true
}

const handleReset = () => {
  uploadRef.value?.clearFiles()
  formModel.value = {
    currencyType: null,
    idType: 1
  }
  formRef.value?.resetFields()
}

const handleClose = () => {
  handleReset()
  visible.value = false
  uploadResult.value = null
}

const handleConfirmSuccess = () => {
  handleClose()
  emit('refresh')
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="$t('goldTransactionTask.batchAdd')"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="batch-upload-container">
      <el-alert
        :title="t('goldTransactionTask.pleaseSelectCurrencyTypeBeforeUpload')"
        type="primary"
        :closable="false"
      />

      <el-form
        ref="formRef"
        class="mt-4"
        :model="formModel"
        :rules="formRules"
        label-width="auto"
      >
        <el-form-item
          :label="t('goldTransactionTask.currencyType')"
          prop="currencyType"
        >
          <el-select v-model="formModel.currencyType">
            <el-option
              v-for="item in selectOption"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item
          :label="t('goldTransactionTask.issueType')"
          prop="idType"
        >
          <el-select v-model="formModel.idType">
            <el-option
              v-for="item in getIdTypeOptions()"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <AxiosUpload
        ref="uploadRef"
        action="/kiti-newadmin/api/auth/wallet-transaction-tasks/import/check"
        accept=".xlsx, .xls"
        :data="{
          currencyType: formModel.currencyType,
          idType: formModel.idType
        }"
        :headers="tokenHeader"
        :limit="1"
        :before-upload="handleUploadBefore"
        :show-file-list="false"
        @success="handleUploadSuccess"
        @error="handleUploadError"
      >
        <template #default>
          <CustomButton
            preset="import"
            :disabled="!formModel.currencyType"
            style="margin: 0 10px"
            :loading="uploadLoading"
          />
        </template>
      </AxiosUpload>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <CustomButton
          type="info"
          @click="handleReset"
        >
          {{ t('goldTransactionTask.reset') }}
        </CustomButton>

        <CustomButton
          preset="close"
          @click="handleClose"
        />
      </div>
    </template>

    <BatchUploadPreviewModal
      ref="batchUploadPreviewModalRef"
      :currencyType="formModel.currencyType"
      @confirm-success="handleConfirmSuccess"
    />
  </el-dialog>
</template>
