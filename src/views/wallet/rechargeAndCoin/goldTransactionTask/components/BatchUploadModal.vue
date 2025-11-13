<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatToken, getToken } from '@/utils/auth'
import BatchUploadPreviewModal from './BatchUploadPreviewModal.vue'
import { RefreshRight } from '@element-plus/icons-vue'
import { getDefaultGoldTypeOptions } from '../pageConfig'
import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'
import { useUserStoreHook } from '@/store/modules/user'

const props = defineProps<{
  fetchData: () => void
}>()

const userStore = useUserStoreHook()
const visible = ref(false)
const uploadResult = ref<any>(null)
const uploadLoading = ref(false)
const batchUploadPreviewModalRef = ref<typeof BatchUploadPreviewModal>()
const uploadRef = ref()
const formRef = ref<ElFormInstance>()
const formModel = ref({
  currencyType: null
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
  if (userStore.user.roles?.includes('hrPerson')) {
    return [
      {
        label: t('goldTransactionTask.goldType.integral'),
        value: 2
      }
    ]
  }
  return getDefaultGoldTypeOptions()
})

const handleUploadError = error => {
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
    currencyType: null
  }
  formRef.value?.resetFields()
}

const handleClose = () => {
  handleReset()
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
      </el-form>

      <el-upload
        ref="uploadRef"
        accept=".xlsx, .xls"
        action="/kiti-newadmin/api/auth/wallet-transaction-tasks/import/check"
        :data="{ currencyType: formModel.currencyType }"
        :headers="tokenHeader"
        :limit="1"
        :before-upload="handleUploadBefore"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :show-file-list="false"
      >
        <template #trigger>
          <el-button
            :disabled="!formModel.currencyType"
            style="margin: 0 10px"
            type="primary"
            :loading="uploadLoading"
          >
            {{ t('buttons.import') }}
          </el-button>
        </template>
      </el-upload>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button
          :icon="RefreshRight"
          @click="handleReset"
        >
          {{ t('goldTransactionTask.reset') }}
        </el-button>

        <el-button @click="handleClose">
          {{ t('buttons.close') }}
        </el-button>
      </div>
    </template>

    <BatchUploadPreviewModal
      ref="batchUploadPreviewModalRef"
      :currencyType="formModel.currencyType"
      :fetchData="props.fetchData"
      :closeUpload="handleClose"
    />
  </el-dialog>
</template>
