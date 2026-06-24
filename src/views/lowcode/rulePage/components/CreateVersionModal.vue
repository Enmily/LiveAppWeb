<script setup lang="ts">
import { RulePageTypeEnum } from '../types'
import { createRulePageContent } from '@/api/lowcode/rulePage'
import { ref } from 'vue'

import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: [contentId: string]
}>()

const pageId = ref('')
const lang = ref('')
const pageType = ref<RulePageTypeEnum>(RulePageTypeEnum.TEMPLATE_CONFIG)
const contentName = ref('')
const confirmLoading = ref(false)

const getInitialContent = () => {
  if (pageType.value === RulePageTypeEnum.RICH_TEXT) {
    return ''
  }

  if (pageType.value === RulePageTypeEnum.IMAGE) {
    return JSON.stringify({ title: '', images: [] })
  }

  return JSON.stringify({ style: {}, chapters: [] })
}

const open = (params: {
  pageId: string
  lang: string
  pageType: RulePageTypeEnum
}) => {
  pageId.value = params.pageId
  lang.value = params.lang
  pageType.value = params.pageType
  contentName.value = ''
  visible.value = true
}

const close = () => {
  visible.value = false
  contentName.value = ''
  pageId.value = ''
  lang.value = ''
}

const handleCancel = () => {
  close()
}

const handleOk = async () => {
  if (!pageId.value) {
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
    const res = await createRulePageContent(pageId.value, {
      lang: lang.value,
      contentName: trimmedName,
      content: getInitialContent()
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
    :title="t('lowcodeRulePage.createVersionModal.title')"
    width="520"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <el-form label-width="120px">
      <el-form-item
        :label="t('lowcodeRulePage.createVersionModal.contentName')"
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
