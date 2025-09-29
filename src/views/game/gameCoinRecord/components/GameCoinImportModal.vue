<script setup lang="ts">
import {
  type UploadInstance,
  type UploadProps,
  type UploadRawFile,
  genFileId
} from 'element-plus'
import Upload from '~icons/ep/upload-filled'
import { batchAddGameCoin } from '@/api/game/gameCoinManage'
import { message } from '@/utils/message'
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

defineOptions({
  name: 'GameCoinImportModal'
})

const emit = defineEmits<{
  confirm: []
}>()

const visible = ref(false)
const loading = ref(false)

const uploadRef = ref<UploadInstance>()

// 关闭对话框
const handleClose = () => {
  visible.value = false
  if (uploadRef.value) {
    uploadRef.value.clearFiles()
  }
}

const customRequest: UploadProps['httpRequest'] = options => {
  const formData = new FormData()

  formData.append(options.filename, options.file, options.file.name)
  console.log(formData.get('file') instanceof File)
  return batchAddGameCoin(formData)
}

const handleSubmit = () => {
  loading.value = true
  if (uploadRef.value) {
    uploadRef.value.submit()
  }
}

const handleExceed: UploadProps['onExceed'] = files => {
  uploadRef.value!.clearFiles()
  const file = files[0] as UploadRawFile

  file.uid = genFileId()
  uploadRef.value!.handleStart(file)
}

const onSuccess = res => {
  loading.value = false
  visible.value = false
  if (res.resultCode === 1) {
    message(res.result, {
      type: 'success'
    })
  } else {
    message(t('tips.importFailed', res.result), {
      type: 'error'
    })
  }
  emit('confirm')
}

const onError = (error: Error) => {
  console.error('游戏币批量增加失败', error)
  message(t('tips.importFailed'), {
    type: 'error'
  })
  loading.value = false
}

defineExpose({
  open: () => (visible.value = true),
  close: handleClose
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="$t('game.gameCoinRecord.batchImport')"
    :close-on-click-modal="false"
    @closed="handleClose"
  >
    <el-upload
      ref="uploadRef"
      accept=".xlsx,.xls,.csv"
      drag
      with-credentials
      :auto-upload="false"
      :limit="1"
      :http-request="customRequest"
      :on-exceed="handleExceed"
      :on-success="onSuccess"
      :on-error="onError"
    >
      <el-icon class="el-icon--upload"><Upload /></el-icon>

      <div class="el-upload__text">
        Drop file here or <em>click to upload</em>
      </div>
    </el-upload>

    <template #footer>
      <div class="text-right">
        <el-button @click="handleClose">{{ $t('buttons.cancel') }}</el-button>

        <el-button
          type="primary"
          :loading="loading"
          @click="handleSubmit"
        >
          {{ $t('buttons.confirm') }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
