<script setup lang="ts">
import { ref } from 'vue'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })
const emit = defineEmits<{ ok: [] }>()

const fileList = ref([])

const open = () => {
  fileList.value = []
  visible.value = true
}

const close = () => {
  visible.value = false
}

const handleOk = () => {
  visible.value = false
  emit('ok')
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('whiteListCenter.whitelist.importTitle')"
    width="480px"
    destroy-on-close
  >
    <el-alert
      :title="t('whiteListCenter.whitelist.uiOnlyTip')"
      type="info"
      :closable="false"
      class="mb-4"
    />

    <el-link type="primary">
      {{ t('whiteListCenter.whitelist.downloadTemplate') }}
    </el-link>

    <el-upload
      v-model:file-list="fileList"
      class="mt-4"
      drag
      :auto-upload="false"
      accept=".xlsx,.xls"
    >
      <div class="el-upload__text">
        {{ t('whiteListCenter.whitelist.importModal.tip') }}
      </div>
    </el-upload>

    <template #footer>
      <CustomButton
        preset="close"
        @click="close"
      />

      <CustomButton
        preset="confirm"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
