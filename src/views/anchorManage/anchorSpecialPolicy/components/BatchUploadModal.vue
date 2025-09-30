<script setup lang="ts">
import { Download } from '@element-plus/icons-vue'
import { batchAddAnchorSpecialPolicyApi } from '@/api/anchorManage/anchorSpecialPolicy'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const props = defineProps<{
  fetchData: () => void
}>()

const visible = ref(false)
const uploadResult = ref<any>(null)
const importConfirmLoading = ref(false)

const open = (resultData?: any) => {
  visible.value = true
  uploadResult.value = resultData?.result || null
}

const handleConfirm = async () => {
  importConfirmLoading.value = true
  try {
    const response = await batchAddAnchorSpecialPolicyApi(
      uploadResult.value.toSave
    )

    if (response.resultCode === 1) {
      message(t('tips.operateSuccess'), { type: 'success' })
      handleClose()
      props.fetchData()
    } else {
      message(response.message || t('tips.operateFailed'), { type: 'error' })
    }
  } catch (error) {
    message(t('tips.operateFailed'), { type: 'error' })
  } finally {
    importConfirmLoading.value = false
  }
}

const handleClose = () => {
  visible.value = false
  uploadResult.value = null
}

const handleExport = () => {
  if (uploadResult.value.fileUrl) {
    const link = document.createElement('a')

    link.href = uploadResult.value.fileUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

defineExpose({
  open
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="$t('anchorSpecialPolicy.batchAddResult')"
    width="800px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="batch-upload-container">
      <div v-if="uploadResult">
        <div
          v-if="uploadResult.success && uploadResult.success.length > 0"
          class="mb-4"
        >
          <p>{{ $t('anchorSpecialPolicy.successData') }}</p>

          <el-table
            :data="uploadResult.success"
            border
            max-height="200"
            style="width: 100%"
          >
            <el-table-column
              prop="anchorId"
              :label="t('common.anchorId')"
              width="120"
            />

            <el-table-column
              prop="userName"
              :label="t('common.anchorNickname')"
              width="100"
            />

            <el-table-column
              prop="region"
              :label="t('anchorSpecialPolicy.region')"
              width="100"
            />

            <el-table-column
              prop="specialPolicy"
              :label="t('anchorSpecialPolicy.specialPolicy')"
              min-width="150"
            />
          </el-table>
        </div>

        <div
          v-if="uploadResult.fail && uploadResult.fail.length > 0"
          class="mb-4"
        >
          <p>{{ $t('anchorSpecialPolicy.failData') }}</p>

          <el-table
            :data="uploadResult.fail"
            border
            max-height="200"
            style="width: 100%"
          >
            <el-table-column
              prop="anchorId"
              :label="t('common.anchorId')"
              width="120"
            />

            <el-table-column
              prop="userName"
              :label="t('common.anchorNickname')"
              width="100"
            />

            <el-table-column
              prop="region"
              :label="t('anchorSpecialPolicy.region')"
              width="100"
            />

            <el-table-column
              prop="specialPolicy"
              :label="t('anchorSpecialPolicy.specialPolicy')"
              width="150"
            />

            <el-table-column
              prop="message"
              :label="t('anchorSpecialPolicy.failReason')"
              min-width="200"
            />
          </el-table>
        </div>
      </div>

      <div v-else>
        <el-empty :description="t('anchorSpecialPolicy.noUploadResult')" />
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          {{ t('anchorSpecialPolicy.notOperate') }}
        </el-button>

        <el-button
          :icon="Download"
          @click="handleExport"
        >
          {{ t('anchorSpecialPolicy.exportResult') }}
        </el-button>

        <el-button
          type="primary"
          :loading="importConfirmLoading"
          @click="handleConfirm"
        >
          {{ t('anchorSpecialPolicy.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
