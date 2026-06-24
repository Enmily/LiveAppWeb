<script setup lang="ts">
import { deleteRulePageContent } from '@/api/lowcode/rulePage'
import { ref } from 'vue'

import { message } from '@/utils/message'
import { t } from '@/plugins/i18n'

const visible = defineModel<boolean>({ default: false })

const emit = defineEmits<{
  ok: []
}>()

const contentId = ref('')
const expectedContentName = ref('')
const inputContentName = ref('')
const confirmLoading = ref(false)

const open = (params: { contentId: string; contentName: string }) => {
  contentId.value = params.contentId
  expectedContentName.value = params.contentName
  inputContentName.value = ''
  visible.value = true
}

const close = () => {
  visible.value = false
  contentId.value = ''
  expectedContentName.value = ''
  inputContentName.value = ''
  confirmLoading.value = false
}

const handleCancel = () => {
  close()
}

const handleOk = async () => {
  const trimmedName = inputContentName.value.trim()
  const expectedName = expectedContentName.value.trim()

  if (!contentId.value) {
    return
  }

  if (!trimmedName && expectedName) {
    message(t('lowcodeRulePage.validator.contentNameRequired'), {
      type: 'warning'
    })
    return
  }

  if (trimmedName !== expectedName) {
    message(t('lowcodeRulePage.validator.contentNameMatchRequired'), {
      type: 'warning'
    })
    return
  }

  confirmLoading.value = true

  try {
    const res = await deleteRulePageContent(contentId.value)

    if (res.code === 0) {
      message(t('operation.success'), { type: 'success' })
      emit('ok')
      close()
    } else {
      message(res.message || t('operation.failed'), { type: 'error' })
    }
  } catch (error) {
    console.error(error)
    message(t('operation.failed'), { type: 'error' })
  } finally {
    confirmLoading.value = false
  }
}

defineExpose({ open, close })
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="t('lowcodeRulePage.deleteVersionModal.title')"
    width="520"
    :close-on-click-modal="false"
    @close="handleCancel"
  >
    <div>
      <div class="delete-version-tip">
        {{ t('lowcodeRulePage.deleteVersionModal.tip') }}
      </div>

      <div class="delete-version-expected">
        {{ t('lowcodeRulePage.deleteVersionModal.expectedPrefix') }}
        <span class="delete-version-expected-name">{{
          expectedContentName || t('lowcodeRulePage.history.unnamed')
        }}</span>
      </div>

      <el-form label-width="120px">
        <el-form-item
          :label="t('lowcodeRulePage.deleteVersionModal.contentName')"
          required
        >
          <el-input
            v-model="inputContentName"
            :placeholder="t('lowcodeRulePage.deleteVersionModal.placeholder')"
          />
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <CustomButton
        preset="close"
        @click="handleCancel"
      />

      <CustomButton
        scene="footer"
        type="danger"
        :loading="confirmLoading"
        @click="handleOk"
      >
        {{ t('buttons.confirm') }}
      </CustomButton>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.delete-version-tip {
  margin-bottom: 12px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--el-text-color-regular);
}

.delete-version-expected {
  margin-bottom: 16px;
  font-size: 14px;
  line-height: 1.5;
  color: var(--el-text-color-primary);
}

.delete-version-expected-name {
  font-weight: 600;
  color: var(--el-color-danger);
}
</style>
