<script setup lang="ts">
import type { RulePageContentRecord } from '../types'
import { ref } from 'vue'
import { saveRulePageContent } from '@/api/lowcode/rulePage'

import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: [contentId: string]
}>()

const sourceContent = ref<RulePageContentRecord>()
const contentName = ref('')
const confirmLoading = ref(false)

const open = (source: RulePageContentRecord) => {
  sourceContent.value = source
  contentName.value = ''
  visible.value = true
}

const close = () => {
  visible.value = false
  contentName.value = ''
  sourceContent.value = undefined
}

const handleCancel = () => {
  close()
}

const handleOk = async () => {
  const source = sourceContent.value

  if (!source) {
    return
  }

  const trimmedName = contentName.value.trim()

  if (!trimmedName) {
    message(t('lowcodeRulePage.validator.contentNameRequired'), {
      type: 'warning'
    })
    return
  }

  confirmLoading.value = true

  try {
    const res = await saveRulePageContent(source.id, {
      contentName: trimmedName
    })

    if (res.code === 0 && res.data?.id) {
      message(t('operation.success'), { type: 'success' })
      emit('ok', res.data.id)
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('lowcodeRulePage.createFromVersionModal.title')"
    width="520"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form label-width="120px">
      <el-form-item
        :label="t('lowcodeRulePage.createFromVersionModal.contentName')"
        required
      >
        <el-input
          v-model="contentName"
          :placeholder="t('lowcodeRulePage.placeholders.contentName')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        preset="confirm"
        :loading="confirmLoading"
        @click="handleOk"
      />
    </template>
  </el-dialog>
</template>
